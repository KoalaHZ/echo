package com.hz.echo;

import android.view.WindowManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** UI thread only. This flag belongs to the Echo window, never to the device. */
@CapacitorPlugin(name = "EchoDisplay")
public class EchoDisplayPlugin extends Plugin {
    private boolean enabled = true;
    private boolean resumed;

    @PluginMethod
    public void keepScreenOn(PluginCall call) {
        boolean requested = Boolean.TRUE.equals(call.getBoolean("enabled", true));
        getActivity().runOnUiThread(() -> {
            enabled = requested;
            apply();
            call.resolve();
        });
    }

    @Override
    protected void handleOnResume() {
        resumed = true;
        apply();
    }

    @Override
    protected void handleOnPause() {
        resumed = false;
        apply();
    }

    private void apply() {
        int flag = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
        if (resumed && enabled) getActivity().getWindow().addFlags(flag);
        else getActivity().getWindow().clearFlags(flag);
    }
}
