import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const root = process.cwd();
const app = join(root, 'android/app/src/main');
const write = async (relative, content) => {
  const target = join(app, relative);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content.trimStart(), 'utf8');
};

await write('java/ir/jalali/calendar/widget/JalaliWidgetProvider.kt', `
package ir.jalali.calendar.widget

import ir.jalali.calendar.R
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.graphics.Color
import android.view.View
import android.content.Intent
import android.widget.RemoteViews
import java.util.Calendar

class JalaliWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { update(context, manager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == Intent.ACTION_DATE_CHANGED ||
            intent.action == Intent.ACTION_TIME_CHANGED ||
            intent.action == Intent.ACTION_TIMEZONE_CHANGED ||
            intent.action == "ir.jalali.calendar.WIDGET_SETTINGS_CHANGED") {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(
                android.content.ComponentName(context, JalaliWidgetProvider::class.java)
            )
            ids.forEach { update(context, manager, it) }
        }
    }

    companion object {
        private fun update(context: Context, manager: AppWidgetManager, id: Int) {
            val prefs = context.getSharedPreferences("jalali_widget_settings", Context.MODE_PRIVATE)
            val config = org.json.JSONObject(prefs.getString("config", "{}") ?: "{}")
            val fontSize = config.optInt("fontSize", 22).coerceIn(14, 34).toFloat()
            val showClock = config.optBoolean("showClock", true)
            val showWeekdays = config.optBoolean("showWeekdays", true)
            val showSeconds = config.optBoolean("showSeconds", false)
            val usePersianDigits = config.optBoolean("usePersianDigits", true)
            val textColor = when (config.optString("textColor", "auto")) {
                "dark" -> Color.rgb(15, 23, 42)
                else -> Color.WHITE
            }
            val accentColor = when (config.optString("accentColor", "teal")) {
                "rose" -> Color.rgb(251, 113, 133)
                "amber" -> Color.rgb(251, 191, 36)
                "slate" -> Color.rgb(148, 163, 184)
                else -> Color.rgb(45, 212, 191)
            }
            val layoutId = R.layout.jalali_widget
            val views = RemoteViews(context.packageName, layoutId)
            views.setTextViewTextSize(R.id.widget_date, android.util.TypedValue.COMPLEX_UNIT_SP, fontSize)
            views.setTextViewTextSize(R.id.widget_weekday, android.util.TypedValue.COMPLEX_UNIT_SP, (fontSize * 0.62f).coerceAtLeast(10f))
            views.setTextViewTextSize(R.id.widget_clock, android.util.TypedValue.COMPLEX_UNIT_SP, fontSize * 1.18f)
            views.setTextColor(R.id.widget_date, textColor)
            views.setTextColor(R.id.widget_clock, textColor)
            views.setTextColor(R.id.widget_weekday, accentColor)
            views.setViewVisibility(R.id.widget_clock, if (showClock) View.VISIBLE else View.GONE)
            views.setViewVisibility(R.id.widget_weekday, if (showWeekdays) View.VISIBLE else View.GONE)
            val clockFormat = if (showSeconds) "HH:mm:ss" else "HH:mm"
            views.setCharSequence(R.id.widget_clock, "setFormat12Hour", clockFormat)
            views.setCharSequence(R.id.widget_clock, "setFormat24Hour", clockFormat)
            val now = Calendar.getInstance()
            val (year, month, day) = JalaliDate.fromGregorian(
                now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1,
                now.get(Calendar.DAY_OF_MONTH)
            )
            val date = "$day \${JalaliDate.months[month - 1]} $year"
            val weekday = JalaliDate.weekdays[now.get(Calendar.DAY_OF_WEEK) - 1]
            views.setTextViewText(R.id.widget_date, JalaliDate.fa(date, usePersianDigits))
            views.setTextViewText(R.id.widget_weekday, weekday)
            val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (open != null) {
                val pending = PendingIntent.getActivity(
                    context, 0, open,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_root, pending)
            }
            manager.updateAppWidget(id, views)
        }
    }
}

private object JalaliDate {
    val months = listOf("فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند")
    val weekdays = listOf("یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه",
        "پنج‌شنبه", "جمعه", "شنبه")

    fun fa(value: String, enabled: Boolean): String {
        if (!enabled) return value
        val digits = "۰۱۲۳۴۵۶۷۸۹"
        return value.map { if (it in '0'..'9') digits[it - '0'] else it }.joinToString("")
    }

    fun fromGregorian(gy: Int, gm: Int, gd: Int): Triple<Int, Int, Int> {
        val gdm = intArrayOf(0,31,59,90,120,151,181,212,243,273,304,334)
        val gy2 = if (gm > 2) gy + 1 else gy
        var days = 355666 + 365 * gy + (gy2 + 3) / 4 - (gy2 + 99) / 100 +
            (gy2 + 399) / 400 + gd + gdm[gm - 1]
        var jy = -1595 + 33 * (days / 12053)
        days %= 12053
        jy += 4 * (days / 1461)
        days %= 1461
        if (days > 365) {
            jy += (days - 1) / 365
            days = (days - 1) % 365
        }
        val jm = if (days < 186) 1 + days / 31 else 7 + (days - 186) / 30
        val jd = 1 + if (days < 186) days % 31 else (days - 186) % 30
        return Triple(jy, jm, jd)
    }
}
`);


await write('res/layout/jalali_widget.xml', `
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="horizontal"
    android:gravity="center_vertical"
    android:layoutDirection="rtl"
    android:textDirection="rtl"
    android:background="@android:color/transparent"
    android:paddingStart="8dp"
    android:paddingEnd="8dp"
    android:paddingTop="4dp"
    android:paddingBottom="4dp">

    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical"
        android:gravity="center_vertical">

        <TextView
            android:id="@+id/widget_date"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="۴ دی ۱۴۰۵"
            android:textColor="#FFFFFFFF"
            android:textSize="21sp"
            android:textStyle="normal"
            android:fontFamily="@font/vazirmatn_regular"
            android:textLocale="fa"
            android:fontFeatureSettings="kern"
            android:textDirection="rtl"
            android:textAlignment="viewStart"
            android:gravity="start"
            android:includeFontPadding="false" />

        <TextView
            android:id="@+id/widget_weekday"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="5dp"
            android:text="یکشنبه"
            android:textColor="#FF54E2D0"
            android:textSize="13sp"
            android:textStyle="normal"
            android:fontFamily="@font/vazirmatn_regular"
            android:textLocale="fa"
            android:fontFeatureSettings="kern"
            android:textDirection="rtl"
            android:textAlignment="viewStart"
            android:gravity="start"
            android:includeFontPadding="false" />
    </LinearLayout>

    <TextClock
        android:id="@+id/widget_clock"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:format12Hour="HH:mm"
        android:format24Hour="HH:mm"
        android:textColor="#FFFFFFFF"
        android:textSize="23sp"
        android:textStyle="normal"
        android:fontFamily="@font/vazirmatn_regular"
        android:textLocale="fa"
        android:includeFontPadding="false" />
</LinearLayout>
`);

await write('java/ir/jalali/calendar/widget/WidgetSettingsPlugin.kt', `
package ir.jalali.calendar.widget
import android.content.Intent
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
@CapacitorPlugin(name = "WidgetSettings")
class WidgetSettingsPlugin : Plugin() {
    @PluginMethod fun apply(call: PluginCall) {
        val settings = call.getString("settings")
        if (settings.isNullOrBlank()) { call.reject("Widget settings are missing"); return }
        context.getSharedPreferences("jalali_widget_settings", android.content.Context.MODE_PRIVATE).edit().putString("config", settings).apply()
        context.sendBroadcast(Intent("ir.jalali.calendar.WIDGET_SETTINGS_CHANGED").setPackage(context.packageName))
        call.resolve()
    }
}
`);
const findMainActivity = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = join(directory, entry.name);
    if (entry.isDirectory()) {
      const found = await findMainActivity(target);
      if (found) return found;
    } else if (entry.name === 'MainActivity.kt' || entry.name === 'MainActivity.java') {
      return target;
    }
  }
  return null;
};
const mainActivityPath = await findMainActivity(join(app, 'java'));
if (!mainActivityPath) throw new Error('Capacitor MainActivity source file was not found');
let mainActivity = await readFile(mainActivityPath, 'utf8');
if (!mainActivity.includes('WidgetSettingsPlugin')) {
  if (mainActivityPath.endsWith('.kt')) {
    mainActivity = mainActivity.replace(
      'import com.getcapacitor.BridgeActivity',
      'import com.getcapacitor.BridgeActivity\nimport ir.jalali.calendar.widget.WidgetSettingsPlugin'
    );
    if (mainActivity.includes('override fun onCreate(')) {
      mainActivity = mainActivity.replace(
        'super.onCreate(savedInstanceState)',
        'registerPlugin(WidgetSettingsPlugin::class.java)\n        super.onCreate(savedInstanceState)'
      );
    } else {
      mainActivity = mainActivity.replace(
        'class MainActivity : BridgeActivity() {',
        'class MainActivity : BridgeActivity() {\n    override fun onCreate(savedInstanceState: android.os.Bundle?) {\n        registerPlugin(WidgetSettingsPlugin::class.java)\n        super.onCreate(savedInstanceState)\n    }'
      );
    }
  } else {
    mainActivity = mainActivity.replace(
      'import com.getcapacitor.BridgeActivity;',
      'import com.getcapacitor.BridgeActivity;\nimport ir.jalali.calendar.widget.WidgetSettingsPlugin;'
    );
    if (mainActivity.includes('void onCreate(')) {
      mainActivity = mainActivity.replace(
        'super.onCreate(savedInstanceState);',
        'registerPlugin(WidgetSettingsPlugin.class);\n        super.onCreate(savedInstanceState);'
      );
    } else {
      mainActivity = mainActivity.replace(
        'public class MainActivity extends BridgeActivity {',
        'public class MainActivity extends BridgeActivity {\n    @Override\n    public void onCreate(android.os.Bundle savedInstanceState) {\n        registerPlugin(WidgetSettingsPlugin.class);\n        super.onCreate(savedInstanceState);\n    }'
      );
    }
  }
  await writeFile(mainActivityPath, mainActivity, 'utf8');
}
await write('res/xml/jalali_widget_info.xml', `
<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:label="@string/widget_name"
    android:description="@string/widget_description"
    android:initialLayout="@layout/jalali_widget"
    android:minWidth="180dp"
    android:minHeight="64dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`);

const baseWidgetLayout = await readFile(join(app, 'res/layout/jalali_widget.xml'), 'utf8');
await write('res/layout/jalali_widget_normal.xml', baseWidgetLayout.replaceAll('android:textStyle="bold"', 'android:textStyle="normal"'));
await write('res/layout/jalali_widget_medium.xml', baseWidgetLayout.replaceAll('android:fontFamily="@font/vazirmatn_regular"', 'android:fontFamily="@font/vazirmatn_regular"').replaceAll('android:textStyle="bold"', 'android:textStyle="normal"'));
// Set a single canonical Persian app/widget label in Android resources.
await write('res/values/strings.xml', `
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">جلالی</string>
    <string name="title_activity_main">جلالی</string>
    <string name="widget_name">تقویم</string>
    <string name="widget_description">ویجت تقویم شمسی</string>
</resources>
`);
const manifestPath = join(app, 'AndroidManifest.xml');
let manifest = await readFile(manifestPath, 'utf8');
// Force the launcher label to use the normalized Persian resource string.
manifest = manifest.replace(/<application([^>]*)>/, (match, attrs) => {
  const cleaned = attrs.replace(/\s+android:label="[^"]*"/g, '');
  return `<application${cleaned} android:label="@string/app_name">`;
});
// The activity inherits the same launcher label from <application>.
manifest = manifest.replace(/<activity([^>]*)>/, (match, attrs) => {
  const cleaned = attrs.replace(/\s+android:label="[^"]*"/g, '');
  return '<activity' + cleaned + '>';
});
if (!manifest.includes('ir.jalali.calendar.widget.JalaliWidgetProvider')) {
  const receiver = `
        <receiver
            android:name="ir.jalali.calendar.widget.JalaliWidgetProvider"
            android:exported="true"
            android:label="@string/widget_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="android.intent.action.DATE_CHANGED" />
                <action android:name="android.intent.action.TIME_SET" />
                <action android:name="android.intent.action.TIMEZONE_CHANGED" />
                <action android:name="ir.jalali.calendar.WIDGET_SETTINGS_CHANGED" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/jalali_widget_info" />
        </receiver>
`;
  if (!manifest.includes('</application>')) throw new Error('AndroidManifest.xml has no application closing tag');
  manifest = manifest.replace('</application>', receiver + '\n    </application>');
}
const permissions = manifest.match(/^\s*<uses-permission(?:-[\w-]+)?\b[^>]*\/\>\s*$/gm) || [];
manifest = manifest.replace(/^\s*<uses-permission(?:-[\w-]+)?\b[^>]*\/\>\s*$/gm, '');
const applicationIndex = manifest.indexOf('<application');
if (applicationIndex < 0) throw new Error('AndroidManifest.xml has no application element');
manifest = manifest.slice(0, applicationIndex) + permissions.join('\n') + '\n    ' + manifest.slice(applicationIndex);
await writeFile(manifestPath, manifest, 'utf8');
console.log('Native transparent Jalali home-screen widget installed.');
