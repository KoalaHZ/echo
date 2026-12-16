"""Sign Echo 1.1.23 on the same Windows account used for Echo 1.0.19.
Only PKCS12 signing via the existing Android SDK tools and DPAPI.
No network requests, key generation, APK installs, or credentials in logs.
"""
from pathlib import Path
import hashlib, os, re, shutil, subprocess, sys, tempfile, zipfile

ZIP_SHA='2d138e27fa96b4f9dbd5a57742cd27a14fd6662152543b336595c823b4a0935c'
APK_SHA='ba96215f608c12522f36b41b81025d6ddc488e9ad7488bab22deaa1143facfab'
SIZE=761942069

def require(test, message):
    if not test:
        raise RuntimeError(message)

def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

def extract(source, dest):
    if source.suffix.lower()=='.apk':
        require(source.stat().st_size==SIZE, 'Wrong APK size')
        shutil.copyfile(source,dest)
    else:
        require(source.stat().st_size==761942231 and sha(source)==ZIP_SHA, 'ZIP hash mismatch')
        with zipfile.ZipFile(source) as z:
            entry='app-release-unsigned.apk'
            require(z.namelist()==[entry] and z.getinfo(entry).file_size==SIZE, 'Unexpected ZIP structure')
            with z.open(entry) as src, dest.open('xb') as out:
                shutil.copyfileobj(src,out,1024*1024)
    require(sha(dest)==APK_SHA, 'APK checksum mismatch')
    print("Build #23 verified.",flush=True)

def run(root,source):
    root=root.resolve()
    vault=root/'SigningVault'
    folder=root/'local-apks'
    trusted=folder/'echo-1.0.19.apk'
    final=folder/'echo-1.1.23.apk'
    require(not final.exists(),'Output exists, no changes made')
    require(trusted.is_file(), 'The reference APK was not found')
    tools=root/'work'/'mobiletools'
    sdk=tools/'android-16'
    java=next(tools.glob('jdk*/bin/java.exe'))
    signer=[java,'-jar',sdk/'lib'/'apksigner.jar']
    cert=sha(vault/'echo.cer')
    proof=vault/'echo.lineage'
    env={k:v for k,v in os.environ.items() if k.upper() not in ('JDK_JAVA_OPTIONS','JAVA_TOOL_OPTIONS','_JAVA_OPTIONS','CLASSPATH')}
    def invoke(args, secrets=None):
        proc=subprocess.run(args,env={**env,**(secrets or {})},cwd=sdk,stdin=subprocess.DEVNULL,capture_output=True)
        if proc.returncode:
            if secrets:
                raise RuntimeError('Signing failed. No file released. Check the local Windows account, SDK and vault.')
            raise RuntimeError('Verification failed: '+proc.stderr.decode(errors='replace')[:160])
        return proc.stdout.decode(errors='replace')
    def identity(apk,code,version):
        desc=invoke([sdk/'aapt.exe','dump','badging',apk])
        require(f"package: name='com.hz.echo' versionCode='{code}' versionName='{version}'" in desc, 'Unexpected package/version')
    def verify(apk,api):
        verify=invoke(signer+['verify','--min-sdk-version',str(api),'--max-sdk-version',str(api),'--verbose','--print-certs',apk])
        hashes=re.findall(r'certificate SHA-256 digest: ([a-f0-9]{64})',verify)
        if not hashes or hashes[0]!=cert or not re.search(r'(?m)^Number of signers: 1\s*
        print('Verified Android API',api,apk.name,flush=True)
    identity(trusted,19,'1.0.19')
    verify(trusted,36)
    details=invoke(signer+['lineage','--in',proof,'--verbose','--print-certs'])
    line=re.findall(r'certificate SHA-256 digest: ([a-f0-9]{64})',details)
    require(len(line)==2 and line[1]==cert and line[0]!=cert and 'Has installed data capability: true' in details and not re.search(r'Has rollback capability\s*:\s*true',details),'Bad rotation proof')
    with tempfile.TemporaryDirectory(dir=root/'work') as d:
        raw=Path(d)/'raw.apk'
        signed=Path(d)/'signed.apk'
        extract(source, raw)
        identity(raw,23,'1.1.23')
        sys.path.insert(0,str(vault))
        from backup import unprotect
        invoke(signer+['sign','--min-sdk-version','28','--rotation-min-sdk-version','28',
            '--v1-signing-enabled','false','--v2-signing-enabled','false','--v3-signing-enabled','true','--v4-signing-enabled','false',
            '--ks',vault/'echo.p12','--ks-key-alias','echo-v2','--ks-pass','env:ECHO_SIGN_PASSWORD',
            '--lineage',proof,'--out',signed,raw],{'ECHO_SIGN_PASSWORD':unprotect(vault/'echo.dpapi')})
        identity(signed,23,'1.1.23')
        for api in (28,33,36):
            verify(signed,api)
        embedded=invoke(signer+['lineage','--in',signed,'--print-certs'])
        require(re.findall(r'certificate SHA-256 digest: ([a-f0-9]{64})',embedded)==line,'Lineage mismatch')
        invoke([sdk/'zipalign.exe','-c','4',signed])
        checksum=sha(signed)
        signed.rename(final)
        print('SHA256:',checksum,flush=True)
        print('Signed APK:',final,flush=True)
        if os.name=='nt': subprocess.Popen([str(Path(os.environ['SystemRoot'])/'explorer.exe'),'/select,',str(final)])
        report=final.with_suffix('.apk.sha256')
        if not report.exists():
            report.write_text(checksum+'  '+final.name+'\n',encoding='ascii')

if __name__=='__main__':
    root=Path(sys.argv[1]) if len(sys.argv)>1 else Path.cwd()
    if len(sys.argv)==1 and not (root/'SigningVault'/'echo.cer').is_file():
        from tkinter import Tk,filedialog
        window=Tk()
        window.withdraw()
        name=filedialog.askdirectory(title='Choose the folder containing Finish.cmd and SigningVault',mustexist=True)
        window.destroy()
        if not name: sys.exit(1)
        root=Path(name)
    if len(sys.argv)>2:
        source=Path(sys.argv[2])
    else:
        files=[f for folder in (Path.home()/'Downloads',Path.home()/'Desktop',root,root/'work'/'packages') for f in folder.glob('echo-unsigned-23*.zip') if f.stat().st_size==761942231]
        if files:
            source=files[0]
        else:
            from tkinter import Tk,filedialog
            window=Tk()
            window.withdraw()
            file=filedialog.askopenfilename(title='Choose echo-unsigned-23.zip',filetypes=[('Echo build','*.zip *.apk')])
            window.destroy()
            if not file: sys.exit(1)
            source=Path(file)
    run(root,source.resolve())
,verify):
            for label in verify.splitlines():
                if 'certificate SHA-256 digest:' in label or 'Number of signers:' in label:
                    print(label)
            raise RuntimeError('Unexpected Android signing certificate for API '+str(api))
        print('Verified Android API',api,apk.name,flush=True)
    identity(trusted,19,'1.0.19')
    verify(trusted,36)
    details=invoke(signer+['lineage','--in',proof,'--verbose','--print-certs'])
    line=re.findall(r'certificate SHA-256 digest: ([a-f0-9]{64})',details)
    require(len(line)==2 and line[1]==cert and line[0]!=cert and 'Has installed data capability: true' in details and not re.search(r'Has rollback capability\s*:\s*true',details),'Bad rotation proof')
    with tempfile.TemporaryDirectory(dir=root/'work') as d:
        raw=Path(d)/'raw.apk'
        signed=Path(d)/'signed.apk'
        extract(source, raw)
        identity(raw,23,'1.1.23')
        sys.path.insert(0,str(vault))
        from backup import unprotect
        invoke(signer+['sign','--min-sdk-version','28','--rotation-min-sdk-version','28',
            '--v1-signing-enabled','false','--v2-signing-enabled','false','--v3-signing-enabled','true','--v4-signing-enabled','false',
            '--ks',vault/'echo.p12','--ks-key-alias','echo-v2','--ks-pass','env:ECHO_SIGN_PASSWORD',
            '--lineage',proof,'--out',signed,raw],{'ECHO_SIGN_PASSWORD':unprotect(vault/'echo.dpapi')})
        identity(signed,23,'1.1.23')
        for api in (28,33,36):
            verify(signed,api)
        embedded=invoke(signer+['lineage','--in',signed,'--print-certs'])
        require(re.findall(r'certificate SHA-256 digest: ([a-f0-9]{64})',embedded)==line,'Lineage mismatch')
        invoke([sdk/'zipalign.exe','-c','4',signed])
        checksum=sha(signed)
        signed.rename(final)
        print('SHA256:',checksum,flush=True)
        print('Signed APK:',final,flush=True)
        if os.name=='nt': subprocess.Popen([str(Path(os.environ['SystemRoot'])/'explorer.exe'),'/select,',str(final)])
        report=final.with_suffix('.apk.sha256')
        if not report.exists():
            report.write_text(checksum+'  '+final.name+'\n',encoding='ascii')

if __name__=='__main__':
    root=Path(sys.argv[1]) if len(sys.argv)>1 else Path.cwd()
    if len(sys.argv)==1 and not (root/'SigningVault'/'echo.cer').is_file():
        from tkinter import Tk,filedialog
        window=Tk()
        window.withdraw()
        name=filedialog.askdirectory(title='Choose the folder containing Finish.cmd and SigningVault',mustexist=True)
        window.destroy()
        if not name: sys.exit(1)
        root=Path(name)
    if len(sys.argv)>2:
        source=Path(sys.argv[2])
    else:
        files=[f for folder in (Path.home()/'Downloads',Path.home()/'Desktop',root,root/'work'/'packages') for f in folder.glob('echo-unsigned-23*.zip') if f.stat().st_size==761942231]
        if files:
            source=files[0]
        else:
            from tkinter import Tk,filedialog
            window=Tk()
            window.withdraw()
            file=filedialog.askopenfilename(title='Choose echo-unsigned-23.zip',filetypes=[('Echo build','*.zip *.apk')])
            window.destroy()
            if not file: sys.exit(1)
            source=Path(file)
    run(root,source.resolve())
