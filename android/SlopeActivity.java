package studio.icefield.snowrush;
import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import android.graphics.Color;
import java.io.*;
import java.util.Collections;

/** Single local asset served only to this WebView. No network permission or JS bridge. */
public final class SlopeActivity extends Activity {
    private WebView game;
    private static final String URL = "https://appassets.androidplatform.net/index.html";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if(Build.VERSION.SDK_INT >= 28){
            WindowManager.LayoutParams lp=getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        game=new WebView(this);
        game.setBackgroundColor(Color.rgb(31,158,211));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);
        WebSettings settings=game.getSettings();
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMediaPlaybackRequiresUserGesture(true);
        game.setWebChromeClient(new WebChromeClient());
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){
                return !URL.equals(request.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest request){
                if(URL.equals(request.getUrl().toString()))try {
                    return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));
                }catch(IOException ex){return null;}
                return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(game);
        immersive();game.loadUrl(URL);
    }
    private void immersive(){
        getWindow().getDecorView().setSystemUiVisibility(
          View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_FULLSCREEN|
          View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|
          View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onWindowFocusChanged(boolean hasFocus){
        super.onWindowFocusChanged(hasFocus);if(hasFocus)immersive();
    }
    @Override public void onBackPressed(){
        game.evaluateJavascript("window.snowBack ? window.snowBack() : false",new ValueCallback<String>(){
            @Override public void onReceiveValue(String value){if(!"true".equals(value))finish();}
        });
    }
    @Override protected void onPause(){
        game.evaluateJavascript("window.snowPause && window.snowPause()",null);
        game.onPause();super.onPause();
    }
    @Override protected void onResume(){super.onResume();game.onResume();immersive();}
    @Override protected void onDestroy(){if(game!=null){game.stopLoading();game.destroy();}super.onDestroy();}
}
