package il.xnet2.apxdemo;

import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanResult;
import android.os.Bundle;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.UUID;

/** חיפוש מכשיר BLE, חיבור, רשימת שירותים וקריאת רמת סוללה (אם יש). */
public class BleActivity extends Activity {
    private static final UUID BATTERY_SERVICE = UUID.fromString("0000180f-0000-1000-8000-00805f9b34fb");
    private static final UUID BATTERY_LEVEL = UUID.fromString("00002a19-0000-1000-8000-00805f9b34fb");
    private TextView status, details;
    private BluetoothGatt gatt;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setTitle("בלוטות׳");
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(32, 32, 32, 32);
        status = new TextView(this);
        status.setTextSize(18);
        details = new TextView(this);
        details.setPadding(0, 24, 0, 0);
        Button scan = new Button(this);
        scan.setText("חיפוש מכשיר");
        root.addView(status);
        root.addView(scan);
        root.addView(details);
        setContentView(root);

        BluetoothManager bm = (BluetoothManager) getSystemService(BLUETOOTH_SERVICE);
        final BluetoothAdapter adapter = bm == null ? null : bm.getAdapter();
        status.setText(adapter != null && adapter.isEnabled() ? "הבלוטות׳ זמין" : "אין בלוטות׳ זמין");
        scan.setOnClickListener(v -> {
            if (adapter == null || !adapter.isEnabled()) { status.setText("אין בלוטות׳ זמין"); return; }
            status.setText("מחפש…");
            final BluetoothLeScanner scanner = adapter.getBluetoothLeScanner();
            scanner.startScan(new ScanCallback() {
                @Override
                public void onScanResult(int type, ScanResult r) {
                    scanner.stopScan(this);
                    BluetoothDevice d = r.getDevice();
                    status.setText("נמצא: " + d.getName() + "\n" + d.getAddress() + "\nמתחבר…");
                    gatt = d.connectGatt(BleActivity.this, false, callback);
                }

                @Override
                public void onScanFailed(int code) { status.setText("החיפוש נכשל (" + code + ")"); }
            });
        });
    }

    private final BluetoothGattCallback callback = new BluetoothGattCallback() {
        @Override
        public void onConnectionStateChange(BluetoothGatt g, int st, int newState) {
            runOnUiThread(() -> {
                if (newState == BluetoothProfile.STATE_CONNECTED) {
                    status.setText("מחובר ל-" + g.getDevice().getName() + ". מחפש שירותים…");
                    g.discoverServices();
                } else {
                    status.setText("מנותק (" + st + ")");
                }
            });
        }

        @Override
        public void onServicesDiscovered(BluetoothGatt g, int st) {
            StringBuilder sb = new StringBuilder("שירותים:\n");
            for (BluetoothGattService s : g.getServices()) {
                sb.append("• ").append(s.getUuid()).append(" (").append(s.getCharacteristics().size()).append(" מאפיינים)\n");
            }
            runOnUiThread(() -> details.setText(sb.toString()));
            BluetoothGattService bat = g.getService(BATTERY_SERVICE);
            if (bat != null) {
                BluetoothGattCharacteristic level = bat.getCharacteristic(BATTERY_LEVEL);
                if (level != null) g.readCharacteristic(level);
            }
        }

        @Override
        public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, int st) {
            if (BATTERY_LEVEL.equals(c.getUuid())) {
                Integer v = c.getIntValue(BluetoothGattCharacteristic.FORMAT_UINT8, 0);
                runOnUiThread(() -> status.setText("סוללה במכשיר: " + v + "%"));
            }
        }
    };

    @Override
    protected void onDestroy() {
        if (gatt != null) { gatt.disconnect(); gatt.close(); }
        super.onDestroy();
    }
}
