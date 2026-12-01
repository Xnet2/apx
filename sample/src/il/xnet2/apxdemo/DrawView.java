package il.xnet2.apxdemo;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.util.AttributeSet;
import android.view.MotionEvent;
import android.view.View;
import java.util.ArrayList;

/** לוח ציור פשוט: מצייר קווים לפי תנועת האצבע. */
public class DrawView extends View {
    private final ArrayList<Path> paths = new ArrayList<>();
    private final ArrayList<Integer> colors = new ArrayList<>();
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint text = new Paint(Paint.ANTI_ALIAS_FLAG);
    private int color = 0xFF2563EB;

    public DrawView(Context c, AttributeSet a) {
        super(c, a);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(6f);
        paint.setStrokeCap(Paint.Cap.ROUND);
        text.setTextSize(18f);
        text.setColor(0xFF9CA3AF);
        text.setTextAlign(Paint.Align.CENTER);
    }

    public void setColor(int c) { color = c; }

    public void clear() { paths.clear(); colors.clear(); invalidate(); }

    @Override
    protected void onDraw(Canvas canvas) {
        canvas.drawColor(0xFFFFFFFF);
        if (paths.isEmpty()) canvas.drawText("ציירו כאן באצבע או בעכבר", getWidth() / 2f, getHeight() / 2f, text);
        for (int i = 0; i < paths.size(); i++) {
            paint.setColor(colors.get(i));
            canvas.drawPath(paths.get(i), paint);
        }
        paint.setColor(color);
        paint.setStyle(Paint.Style.FILL);
        canvas.drawCircle(24, 24, 12, paint);
        paint.setStyle(Paint.Style.STROKE);
    }

    @Override
    public boolean onTouchEvent(MotionEvent e) {
        float x = e.getX(), y = e.getY();
        if (e.getAction() == MotionEvent.ACTION_DOWN) {
            Path p = new Path();
            p.moveTo(x, y);
            paths.add(p);
            colors.add(color);
        } else if (e.getAction() == MotionEvent.ACTION_MOVE && !paths.isEmpty()) {
            paths.get(paths.size() - 1).lineTo(x, y);
        }
        invalidate();
        return true;
    }
}
