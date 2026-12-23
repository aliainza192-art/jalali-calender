import { mkdir, readFile, writeFile } from 'node:fs/promises';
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

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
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
            intent.action == Intent.ACTION_TIMEZONE_CHANGED) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(
                android.content.ComponentName(context, JalaliWidgetProvider::class.java)
            )
            ids.forEach { update(context, manager, it) }
        }
    }

    companion object {
        private fun update(context: Context, manager: AppWidgetManager, id: Int) {
            val views = RemoteViews(context.packageName, R.layout.jalali_widget)
            val now = Calendar.getInstance()
            val (year, month, day) = JalaliDate.fromGregorian(
                now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1,
                now.get(Calendar.DAY_OF_MONTH)
            )
            val date = "$day \${JalaliDate.months[month - 1]} $year"
            val weekday = JalaliDate.weekdays[now.get(Calendar.DAY_OF_WEEK) - 1]
            views.setTextViewText(R.id.widget_date, JalaliDate.fa(date))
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

    fun fa(value: String): String {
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

// Resolve the generated Android namespace so the widget can import its R class.
const gradleFile = join(root, 'android/app/build.gradle');
const gradleKtsFile = join(root, 'android/app/build.gradle.kts');
let gradleText = '';
try { gradleText = await readFile(gradleFile, 'utf8'); }
catch { gradleText = await readFile(gradleKtsFile, 'utf8'); }
const namespaceMatch = gradleText.match(/namespace\\s*(?:=\\s*)?["']([^"']+)["']/);
if (!namespaceMatch) throw new Error('Android namespace not found in app Gradle file');
const kotlinPath = join(app, 'java/ir/jalali/calendar/widget/JalaliWidgetProvider.kt');
let kotlinText = await readFile(kotlinPath, 'utf8');
kotlinText = kotlinText.replace('import ir.jalali.calendar.R', 'import ' + namespaceMatch[1] + '.R');
await writeFile(kotlinPath, kotlinText, 'utf8');

await write('res/layout/jalali_widget.xml', `
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="horizontal"
    android:gravity="center_vertical"
    android:layoutDirection="rtl"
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
            android:text="۲ دی ۱۴۰۵"
            android:textColor="#FFFFFFFF"
            android:textSize="21sp"
            android:textStyle="bold"
            android:fontFamily="sans-serif"
            android:includeFontPadding="false"
            android:shadowColor="#99000000"
            android:shadowDx="0"
            android:shadowDy="1"
            android:shadowRadius="3" />

        <TextView
            android:id="@+id/widget_weekday"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="5dp"
            android:text="چهارشنبه"
            android:textColor="#FF54E2D0"
            android:textSize="13sp"
            android:fontFamily="sans-serif"
            android:includeFontPadding="false"
            android:shadowColor="#99000000"
            android:shadowDx="0"
            android:shadowDy="1"
            android:shadowRadius="3" />
    </LinearLayout>

    <TextClock
        android:id="@+id/widget_clock"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:format12Hour="HH:mm"
        android:format24Hour="HH:mm"
        android:textColor="#FFFFFFFF"
        android:textSize="23sp"
        android:textStyle="bold"
        android:fontFamily="sans-serif"
        android:includeFontPadding="false"
        android:shadowColor="#99000000"
        android:shadowDx="0"
        android:shadowDy="1"
        android:shadowRadius="3" />
</LinearLayout>
`);

await write('res/xml/jalali_widget_info.xml', `
<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/app_name"
    android:initialLayout="@layout/jalali_widget"
    android:minWidth="180dp"
    android:minHeight="64dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`);

const manifestPath = join(app, 'AndroidManifest.xml');
let manifest = await readFile(manifestPath, 'utf8');
if (!manifest.includes('ir.jalali.calendar.widget.JalaliWidgetProvider')) {
  const receiver = `
        <receiver
            android:name="ir.jalali.calendar.widget.JalaliWidgetProvider"
            android:exported="true"
            android:label="تقویم شمسی شفاف">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="android.intent.action.DATE_CHANGED" />
                <action android:name="android.intent.action.TIME_SET" />
                <action android:name="android.intent.action.TIMEZONE_CHANGED" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/jalali_widget_info" />
        </receiver>
`;
  if (!manifest.includes('</application>')) throw new Error('AndroidManifest.xml has no application closing tag');
  manifest = manifest.replace('</application>', receiver + '\n    </application>');
  await writeFile(manifestPath, manifest, 'utf8');
}
console.log('Native transparent Jalali home-screen widget installed.');
