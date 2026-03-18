package com.shopindiaandroid.android;
import android.content.*; import android.net.Uri; import android.os.*; import android.webkit.JavascriptInterface; import android.widget.Toast; import org.json.JSONObject;
public class Bridge {
    private final Context ctx; Bridge(Context c){this.ctx=c;}
    @JavascriptInterface public void showToast(String m){Toast.makeText(ctx,m,Toast.LENGTH_SHORT).show();}
    @JavascriptInterface public String getDeviceInfo(){try{JSONObject j=new JSONObject();j.put("brand",Build.BRAND);j.put("model",Build.MODEL);j.put("sdk",Build.VERSION.SDK_INT);j.put("pkg","com.shopindiaandroid.android");return j.toString();}catch(Exception e){return "{}";}}
    @JavascriptInterface public void share(String t,String u){Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,u!=null&&!u.isEmpty()?t+"\n"+u:t);ctx.startActivity(Intent.createChooser(i,"Share"));}
    @JavascriptInterface public void openUrl(String u){try{ctx.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(u)));}catch(Exception e){}}
    @JavascriptInterface public boolean isAndroidApp(){return true;}
    @JavascriptInterface public void vibrate(int ms){Vibrator v=(Vibrator)ctx.getSystemService(Context.VIBRATOR_SERVICE);if(v==null)return;if(Build.VERSION.SDK_INT>=Build.VERSION_CODES.O)v.vibrate(VibrationEffect.createOneShot(ms,VibrationEffect.DEFAULT_AMPLITUDE));else v.vibrate(ms);}
    @JavascriptInterface public void copyText(String t){ClipboardManager c=(ClipboardManager)ctx.getSystemService(Context.CLIPBOARD_SERVICE);if(c!=null){c.setPrimaryClip(ClipData.newPlainText("t",t));showToast("Copied!");}}
}