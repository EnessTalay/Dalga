package tr.dalga.slalom;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
public class Race extends Activity {
 private WebView game;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  game=new WebView(this);
  game.setBackgroundColor(0xff05253b);
  game.setOverScrollMode(View.OVER_SCROLL_NEVER);
  WebSettings settings=game.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setAllowContentAccess(false);
  settings.setBlockNetworkLoads(true);
  game.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
  });
  setContentView(game);
  game.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
   return i.consumeSystemWindowInsets();
  });
  game.loadUrl("file:///android_asset/index.html");
  if(android.os.Build.VERSION.SDK_INT>=33)
   getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::goBack);
 }
 private void goBack(){game.evaluateJavascript("window.backGame && backGame()",v->{if(!"true".equals(v))finish();});}
 @Override public void onBackPressed(){goBack();}
 @Override protected void onPause(){game.evaluateJavascript("window.onblur && window.onblur()",null);game.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();game.onResume();}
 @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}
