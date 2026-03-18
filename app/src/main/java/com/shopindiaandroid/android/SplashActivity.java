package com.shopindiaandroid.android;
import android.annotation.SuppressLint; import android.content.Intent; import android.os.*; import android.view.WindowManager; import android.view.animation.AlphaAnimation; import androidx.appcompat.app.AppCompatActivity;
@SuppressLint("CustomSplashScreen")
public class SplashActivity extends AppCompatActivity {
    @Override protected void onCreate(Bundle s) {
        super.onCreate(s); getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        setContentView(R.layout.activity_splash);
        AlphaAnimation a=new AlphaAnimation(0f,1f); a.setDuration(500); a.setFillAfter(true);
        if(findViewById(R.id.sico)!=null) findViewById(R.id.sico).startAnimation(a);
        new Handler(Looper.getMainLooper()).postDelayed(()->{
            startActivity(new Intent(this,MainActivity.class));
            overridePendingTransition(android.R.anim.fade_in,android.R.anim.fade_out); finish();
        }, 1500);
    }
}