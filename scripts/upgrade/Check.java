package test.upgrade;
import android.app.*;
import android.os.Bundle;
import android.content.Intent;
import android.view.*;
import android.webkit.WebView;
import java.io.File;
import java.nio.file.Files;
import java.util.concurrent.*;

public class Check extends Instrumentation {
    private boolean seed;
    public void onCreate(Bundle args) {
        seed = "seed".equals(args.getString("mode"));
        start();
    }
    private WebView find(View v) {
        if (v instanceof WebView) return (WebView)v;
        if (v instanceof ViewGroup) {
            ViewGroup g=(ViewGroup)v;
            for(int i=0;i<g.getChildCount();i++) {
                WebView w=find(g.getChildAt(i));
                if(w!=null) return w;
            }
        }
        return null;
    }
    private String js(Activity a, String script) throws Exception {
        ArrayBlockingQueue<String> q=new ArrayBlockingQueue<>(1);
        runOnMainSync(()->{
            WebView w=find(a.getWindow().getDecorView());
            if(w==null) q.offer("missing");
            else w.evaluateJavascript(script,v->q.offer(String.valueOf(v)));
        });
        return q.poll(12,TimeUnit.SECONDS);
    }
    @Override public void onStart() {
        Bundle status=new Bundle();
        try {
            String id=getTargetContext().getPackageName();
            Activity a=startActivitySync(new Intent().setClassName(id,id+".MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            int tries=0;
            while (!"true".equals(js(a,"document.readyState==='complete'&&document.body.innerText.length>3"))) {
                if(++tries>=50) throw new Exception("Web app did not start");
                Thread.sleep(500);
            }
            Thread.sleep(3000);
            String test="(()=>{const seed="+seed+";const k='echo-data-v1';const d=JSON.parse(localStorage.getItem(k));if(!d||!d.texts.length)return false;if(seed){d.days['2026-01-01']={attempts:7,accuracySum:5};d.readings=[{id:'ra1',date:100,textId:d.texts[0].id,title:'CI sample',grade:'4',accuracy:0.8,saved:true}];d.texts.push({id:'ci-test',title:'sample',body:'Practice makes progress.',pos:0,best:{0:'4'},updated:100});localStorage.setItem(k,JSON.stringify(d))}return d.days['2026-01-01'].attempts===7&&d.readings[0].id==='ra1'&&d.readings[0].saved&&d.texts.some(t=>t.id==='ci-test'&&t.best[0]==='4')&&!document.body.innerText.includes('已停止自动覆盖');})()";
            if (!"true".equals(js(a,test))) throw new Exception("Progress mismatch");
            File audio=new File(getTargetContext().getFilesDir(),"recordings/ra1.wav");
            byte[] sample=java.nio.ByteBuffer.allocate(48).order(java.nio.ByteOrder.LITTLE_ENDIAN)
                .putInt(0x46464952).putInt(40).putInt(0x45564157).putInt(0x20746d66)
                .putInt(16).putShort((short)1).putShort((short)1).putInt(16000).putInt(32000)
                .putShort((short)2).putShort((short)16).putInt(0x61746164).putInt(4)
                .putShort((short)72).putShort((short)-88).array();
            if(seed){Files.createDirectories(audio.getParentFile().toPath());Files.write(audio.toPath(),sample);}
            if(!java.util.Arrays.equals(sample,Files.readAllBytes(audio.toPath()))) throw new Exception("WAV mismatch");
            Thread.sleep(4500);
            status.putString("result",seed?"SEED_OK":"RESTORE_OK");
            finish(Activity.RESULT_OK,status);
        } catch(Throwable e) {
            status.putString("result","FAIL "+e);
            finish(Activity.RESULT_CANCELED,status);
        }
    }
}
