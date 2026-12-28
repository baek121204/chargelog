package com.chargelog;

import android.app.Activity;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

public class MainActivity extends Activity {
    private ValueCallback<Uri[]> fileCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        webView.addJavascriptInterface(this, "AndroidBattery");
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                startActivityForResult(params.createIntent(), 1);
                return true;
            }
        });
        setContentView(webView);
        webView.loadUrl("file:///android_asset/index.html");
    }

    @JavascriptInterface
    public String read() {
        Intent i = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        BatteryManager bm = (BatteryManager) getSystemService(BATTERY_SERVICE);
        int plug = i.getIntExtra("plugged", 0);
        String type = plug == 0 ? "" : plug == 1 ? "어댑터" : plug == 2 ? "USB"
                : plug == 4 ? "무선" : "거치대";
        double volt = i.getIntExtra("voltage", 0) / 1000.0;
        double amp = Math.abs((double) bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW));
        amp = amp > 20000 ? amp / 1000000 : amp / 1000;
        if (amp > 20) amp = 0;
        double max = (i.getIntExtra("max_charging_current", 0) / 1000000.0)
                * (i.getIntExtra("max_charging_voltage", 0) / 1000000.0);
        return "{\"type\":\"" + type + "\",\"watt\":" + (volt * amp)
                + ",\"volt\":" + volt + ",\"max\":" + max
                + ",\"temp\":" + (i.getIntExtra("temperature", 0) / 10.0)
                + ",\"level\":" + i.getIntExtra("level", 0) + "}";
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == 1 && fileCallback != null) {
            fileCallback.onReceiveValue(
                    WebChromeClient.FileChooserParams.parseResult(result, data));
            fileCallback = null;
        }
    }
}
