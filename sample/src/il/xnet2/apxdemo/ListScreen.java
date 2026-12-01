package il.xnet2.apxdemo;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.ListView;

public class ListScreen extends Activity {
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getActionBar().setDisplayHomeAsUpEnabled(true);
        final String[] fruits = getResources().getStringArray(R.array.fruits);
        ListView list = new ListView(this);
        list.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_list_item_1, fruits));
        list.setOnItemClickListener((parent, view, pos, id) -> {
            setResult(RESULT_OK, new Intent().putExtra("fruit", fruits[pos]));
            finish();
        });
        setContentView(list);
    }

    @Override
    public boolean onOptionsItemSelected(android.view.MenuItem item) {
        if (item.getItemId() == android.R.id.home) { finish(); return true; }
        return super.onOptionsItemSelected(item);
    }
}
