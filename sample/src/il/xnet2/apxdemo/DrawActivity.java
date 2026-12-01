package il.xnet2.apxdemo;

import android.app.Activity;
import android.os.Bundle;

public class DrawActivity extends Activity {
    private static final int[] COLORS = {0xFF2563EB, 0xFFE11D48, 0xFF16A34A, 0xFFF59E0B};
    private int colorIndex;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.activity_draw);
        final DrawView board = (DrawView) findViewById(R.id.board);
        findViewById(R.id.clear).setOnClickListener(v -> board.clear());
        findViewById(R.id.color).setOnClickListener(v -> {
            colorIndex = (colorIndex + 1) % COLORS.length;
            board.setColor(COLORS[colorIndex]);
        });
    }
}
