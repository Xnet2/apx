package il.xnet2.apxdemo;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.AlertDialog;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final int PICK_FRUIT = 7;
    private int count;
    private TextView counter;
    private SharedPreferences prefs;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.activity_main);
        prefs = getSharedPreferences("demo", MODE_PRIVATE);
        counter = (TextView) findViewById(R.id.counter);
        final CheckBox remember = (CheckBox) findViewById(R.id.remember);
        remember.setChecked(prefs.getBoolean("remember", true));
        count = remember.isChecked() ? prefs.getInt("count", 0) : 0;
        showCount();

        findViewById(R.id.plus).setOnClickListener(v -> { count++; save(); });
        findViewById(R.id.minus).setOnClickListener(v -> { count--; save(); });
        remember.setOnCheckedChangeListener((b, on) -> prefs.edit().putBoolean("remember", on).apply());

        String fruit = prefs.getString("fruit", null);
        if (fruit != null) ((TextView) findViewById(R.id.fruit)).setText("הפרי שנבחר: " + fruit);

        findViewById(R.id.pick).setOnClickListener(v ->
                startActivityForResult(new Intent(this, ListScreen.class), PICK_FRUIT));
        findViewById(R.id.draw).setOnClickListener(v -> startActivity(new Intent(this, DrawActivity.class)));
        findViewById(R.id.dialog).setOnClickListener(v -> showDialog());
        findViewById(R.id.notify).setOnClickListener(v -> scheduleNotification());
        findViewById(R.id.camera).setOnClickListener(v ->
                startActivityForResult(new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE), TAKE_PHOTO));
        findViewById(R.id.ble).setOnClickListener(v -> startActivity(new Intent(this, BleActivity.class)));
    }

    private static final int TAKE_PHOTO = 8;

    public void sayHello(View v) {
        String name = ((EditText) findViewById(R.id.name)).getText().toString().trim();
        if (name.isEmpty()) {
            Toast.makeText(this, "כתבו שם קודם", Toast.LENGTH_SHORT).show();
            return;
        }
        ((TextView) findViewById(R.id.greeting)).setText(getString(R.string.hello, name));
        Toast.makeText(this, "נעים להכיר, " + name, Toast.LENGTH_SHORT).show();
    }

    private void save() {
        showCount();
        if (((CheckBox) findViewById(R.id.remember)).isChecked()) prefs.edit().putInt("count", count).apply();
    }

    private void showCount() {
        counter.setText(String.valueOf(count));
        counter.setTextColor(count < 0 ? 0xFFD32F2F : 0xFF212121);
    }

    private void showDialog() {
        final String[] sizes = {"קטן", "בינוני", "גדול"};
        new AlertDialog.Builder(this)
                .setTitle("איזה גודל?")
                .setItems(sizes, (d, which) -> {
                    float sp = 14 + which * 6.5f;
                    counter.setTextSize(sp + 12f);
                    Toast.makeText(this, "נבחר: " + sizes[which] + " (" + sp + ")", Toast.LENGTH_SHORT).show();
                })
                .setNegativeButton("ביטול", null)
                .show();
    }

    private void scheduleNotification() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        nm.createNotificationChannel(new NotificationChannel("demo", "דוגמה", NotificationManager.IMPORTANCE_DEFAULT));
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, DrawActivity.class), PendingIntent.FLAG_IMMUTABLE);
            Notification n = new Notification.Builder(this, "demo")
                    .setSmallIcon(R.drawable.icon)
                    .setContentTitle("תזכורת מהדוגמה")
                    .setContentText("המונה עומד על " + count + ". לחצו כדי לצייר")
                    .setContentIntent(pi).setAutoCancel(true).build();
            nm.notify(1, n);
        }, 3000);
        Toast.makeText(this, "ההתראה תגיע בעוד 3 שניות", Toast.LENGTH_SHORT).show();
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == TAKE_PHOTO) {
            if (res == RESULT_OK && data != null && data.getExtras() != null) {
                android.graphics.Bitmap bmp = (android.graphics.Bitmap) data.getExtras().get("data");
                android.widget.ImageView photo = (android.widget.ImageView) findViewById(R.id.photo);
                photo.setImageBitmap(bmp);
                photo.setVisibility(View.VISIBLE);
                Toast.makeText(this, "צולמה תמונה " + bmp.getWidth() + "×" + bmp.getHeight(), Toast.LENGTH_SHORT).show();
            } else {
                Toast.makeText(this, "הצילום בוטל", Toast.LENGTH_SHORT).show();
            }
            return;
        }
        if (req == PICK_FRUIT && res == RESULT_OK && data != null) {
            String fruit = data.getStringExtra("fruit");
            prefs.edit().putString("fruit", fruit).apply();
            ((TextView) findViewById(R.id.fruit)).setText("הפרי שנבחר: " + fruit);
        }
    }

    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        getMenuInflater().inflate(R.menu.main, menu);
        return true;
    }

    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        if (item.getItemId() == R.id.menu_reset) {
            count = 0;
            save();
            return true;
        }
        if (item.getItemId() == R.id.menu_about) {
            new AlertDialog.Builder(this).setTitle("אודות")
                    .setMessage("אפליקציית דוגמה קטנה שנבנתה כדי לבדוק את מריץ האפליקציות.")
                    .setPositiveButton("סגירה", null).show();
            return true;
        }
        return super.onOptionsItemSelected(item);
    }
}
