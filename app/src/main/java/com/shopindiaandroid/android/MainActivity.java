package com.shopindiaandroid.android;
import android.annotation.SuppressLint; import android.app.Activity; import android.content.Intent;
import android.graphics.Bitmap; import android.net.Uri; import android.os.*; import android.provider.MediaStore;
import android.view.*; import android.webkit.*; import android.widget.*;
import androidx.appcompat.app.AppCompatActivity; import androidx.core.content.FileProvider;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout; import androidx.webkit.*;
import java.io.*; import java.text.SimpleDateFormat; import java.util.*;
public class MainActivity extends AppCompatActivity {
    private static final String URL="file:///android_asset/www/app/src/main/assets/www/index.html"; private static final int FILE_REQ=1001;
    private WebView wv; private ProgressBar pb; private SwipeRefreshLayout srl;
    private ValueCallback<Uri[]> fileCb; private String camPath;
    @SuppressLint("SetJavaScriptEnabled") @Override protected void onCreate(Bundle sv){
        super.onCreate(sv); setContentView(R.layout.activity_main);
        wv=findViewById(R.id.webView); pb=findViewById(R.id.progressBar); srl=findViewById(R.id.swipeRefresh);
        WebSettings ws=wv.getSettings();
        ws.setJavaScriptEnabled(true); ws.setDomStorageEnabled(true); ws.setDatabaseEnabled(true);
        ws.setAllowFileAccess(true); ws.setAllowContentAccess(true);
        if(Build.VERSION.SDK_INT<=Build.VERSION_CODES.Q){ws.setAllowFileAccessFromFileURLs(true);ws.setAllowUniversalAccessFromFileURLs(true);}
        ws.setMediaPlaybackRequiresUserGesture(false); ws.setUseWideViewPort(true); ws.setLoadWithOverviewMode(true); ws.setSupportZoom(false);
        if(WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) WebSettingsCompat.setAlgorithmicDarkeningAllowed(ws,true);
        CookieManager.getInstance().setAcceptCookie(true); CookieManager.getInstance().setAcceptThirdPartyCookies(wv,true);
        wv.addJavascriptInterface(new Bridge(this),"Android");
        wv.setWebViewClient(new WebViewClient(){
            @Override public void onPageStarted(WebView v,String u,Bitmap f){pb.setVisibility(View.VISIBLE);}
            @Override public void onPageFinished(WebView v,String u){pb.setVisibility(View.GONE);srl.setRefreshing(false);v.evaluateJavascript("(function(){var m=document.querySelector('meta[name=viewport]');if(!m){m=document.createElement('meta');m.name='viewport';m.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no';document.head.appendChild(m);}})();",null);}
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){String u=r.getUrl().toString();if(u.startsWith("tel:")||u.startsWith("mailto:")||u.startsWith("whatsapp:")||u.startsWith("upi:")||u.startsWith("intent:")||u.startsWith("market:")){try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(u)));}catch(Exception e){}return true;}return false;}
        });
        wv.setWebChromeClient(new WebChromeClient(){
            @Override public void onProgressChanged(WebView v,int p){pb.setProgress(p);}
            @Override public void onGeolocationPermissionsShowPrompt(String o,GeolocationPermissions.Callback cb){cb.invoke(o,true,false);}
            @Override public void onPermissionRequest(PermissionRequest r){runOnUiThread(()->r.grant(r.getResources()));}
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]>cb,FileChooserParams p){fileCb=cb;openChooser();return true;}
        });
        srl.setColorSchemeColors(0xFF34a853); srl.setOnRefreshListener(()->wv.reload());
        wv.loadUrl(URL);
    }
    private void openChooser(){Intent cam=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);File img=null;try{img=File.createTempFile("IMG_"+new SimpleDateFormat("yyyyMMdd_HHmmss",Locale.US).format(new Date()),".jpg",getExternalFilesDir(android.os.Environment.DIRECTORY_PICTURES));}catch(IOException e){}if(img!=null){camPath=img.getAbsolutePath();cam.putExtra(MediaStore.EXTRA_OUTPUT,FileProvider.getUriForFile(this,getPackageName()+".fileprovider",img));}Intent gal=new Intent(Intent.ACTION_GET_CONTENT);gal.addCategory(Intent.CATEGORY_OPENABLE);gal.setType("*/*");Intent ch=Intent.createChooser(gal,"Choose");if(cam.resolveActivity(getPackageManager())!=null)ch.putExtra(Intent.EXTRA_INITIAL_INTENTS,new Intent[]{cam});startActivityForResult(ch,FILE_REQ);}
    @Override protected void onActivityResult(int req,int res,Intent d){super.onActivityResult(req,res,d);if(req==FILE_REQ&&fileCb!=null){Uri[]r=null;if(res==Activity.RESULT_OK){if(d==null||d.getData()==null){if(camPath!=null)r=new Uri[]{Uri.parse("file:"+camPath)};}else r=new Uri[]{d.getData()};}fileCb.onReceiveValue(r);fileCb=null;}}
    @Override public boolean onKeyDown(int k,KeyEvent e){if(k==KeyEvent.KEYCODE_BACK&&wv.canGoBack()){wv.goBack();return true;}return super.onKeyDown(k,e);}
    @Override protected void onResume(){super.onResume();wv.onResume();}
    @Override protected void onPause(){super.onPause();wv.onPause();}
    @Override protected void onDestroy(){super.onDestroy();wv.destroy();}
}