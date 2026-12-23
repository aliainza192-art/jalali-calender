import type { WidgetConfig } from '../types/calendar';

function toAndroidHexAlpha(opacityPercent: number, isDarkText: boolean): string {
  const clamped = Math.max(0, Math.min(100, opacityPercent));
  const alphaInt = Math.round((clamped / 100) * 255);
  const alphaHex = alphaInt.toString(16).padStart(2, '0').toUpperCase();
  const rgb = isDarkText ? 'FFFFFF' : '0B1622';
  return `#${alphaHex}${rgb}`;
}

function toAndroidBorderHex(opacityPercent: number, isDarkText: boolean): string {
  if (opacityPercent <= 0) return '#00000000';
  const alphaInt = Math.round((opacityPercent / 100) * 255);
  const alphaHex = alphaInt.toString(16).padStart(2, '0').toUpperCase();
  const rgb = isDarkText ? '0F172A' : 'FFFFFF';
  return `#${alphaHex}${rgb}`;
}

export function generateAndroidWidgetFiles(config: WidgetConfig) {
  const isDarkText = config.textColor === 'dark';
  const bgHex = toAndroidHexAlpha(config.opacity, isDarkText);
  const borderHex = toAndroidBorderHex(config.borderOpacity, isDarkText);
  const primaryText = isDarkText ? '#0F172A' : '#FFFFFF';
  const androidWeight = config.fontWeight === 'bold' ? 'bold' : 'normal';
  const androidFontFamily = config.fontWeight === 'medium' ? 'sans-serif-medium' : 'sans-serif';
  const dateSize = config.fontSize;
  const secondaryText = isDarkText ? '#B30F172A' : '#CCFFFFFF';
  const accentHex =
    config.accentColor === 'rose'
      ? '#FB7185'
      : config.accentColor === 'amber'
      ? '#FBBF24'
      : config.accentColor === 'slate'
      ? isDarkText
        ? '#334155'
        : '#CBD5E1'
      : '#2DD4BF';

  const minHeightDp = config.size === '4x1' ? 68 : config.size === '4x2' ? 128 : 260;

  const drawableXml = `<?xml version="1.0" encoding="utf-8"?>
<!-- res/drawable/bg_jalali_transparent_widget.xml -->
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <!-- شفافیت پس‌زمینه: ${config.opacity}% -->
    <solid android:color="${bgHex}" />
    <corners android:radius="${config.radius}dp" />
    <stroke
        android:width="1dp"
        android:color="${borderHex}" />
</shape>
`;

  const layoutXml = `<?xml version="1.0" encoding="utf-8"?>
<!-- res/layout/widget_jalali_transparent.xml -->
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/bg_jalali_transparent_widget"
    android:gravity="center_vertical"
    android:layoutDirection="rtl"
    android:textDirection="rtl"
    android:orientation="vertical"
    android:padding="16dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:orientation="vertical">

            <TextView
                android:id="@+id/txt_jalali_date"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:fontFamily="${androidFontFamily}"
                android:textDirection="rtl"
                android:textAlignment="viewStart"
                android:gravity="start"
                android:includeFontPadding="true"
                android:text="۲ دی ۱۴۰۵"
                android:textColor="${primaryText}"
                android:textSize="${dateSize}sp"
                android:textStyle="${androidWeight}"${config.textShadow ? `
                android:shadowColor="#AA000000"
                android:shadowDx="0"
                android:shadowDy="2"
                android:shadowRadius="6"` : ''} />

            <TextView
                android:id="@+id/txt_weekday"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="2dp"
                android:textDirection="rtl"
                android:textAlignment="viewStart"
                android:gravity="start"
                android:includeFontPadding="true"
                android:text="چهارشنبه · زمستان"
                android:textColor="${accentHex}"
                android:textSize="${Math.max(10, Math.round(dateSize * 0.58))}sp"\n                android:textStyle="${androidWeight}"${config.textShadow ? `
                android:shadowColor="#99000000"
                android:shadowDx="0"
                android:shadowDy="1"
                android:shadowRadius="4"` : ''} />
        </LinearLayout>
${config.showClock ? `
        <TextClock
            android:id="@+id/txt_live_clock"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:format12Hour="${config.showSeconds ? 'HH:mm:ss' : 'HH:mm'}"
            android:format24Hour="${config.showSeconds ? 'HH:mm:ss' : 'HH:mm'}"
            android:textColor="${primaryText}"
            android:textSize="${Math.round(dateSize * 1.18)}sp"
            android:textStyle="${androidWeight}"${config.textShadow ? `
            android:shadowColor="#AA000000"
            android:shadowDx="0"
            android:shadowDy="2"
            android:shadowRadius="6"` : ''} />` : ''}
    </LinearLayout>
${config.showGregorian || config.showHijri ? `
    <TextView
        android:id="@+id/txt_secondary_dates"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="23 December 2026  ·  ۱۴ رجب ۱۴۴۸"
        android:textColor="${secondaryText}"
        android:textSize="12sp"${config.textShadow ? `
        android:shadowColor="#88000000"
        android:shadowDx="0"
        android:shadowDy="1"
        android:shadowRadius="3"` : ''} />` : ''}
${config.showOccasion ? `
    <TextView
        android:id="@+id/txt_occasion"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:maxLines="1"
        android:ellipsize="end"
        android:text="مناسبت امروز در اینجا نمایش داده می‌شود"
        android:textColor="${secondaryText}"
        android:textSize="12sp" />` : ''}
</LinearLayout>
`;

  const providerInfoXml = `<?xml version="1.0" encoding="utf-8"?>
<!-- res/xml/jalali_widget_info.xml -->
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_jalali_transparent"
    android:minWidth="250dp"
    android:minHeight="${minHeightDp}dp"
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="4"
    android:targetCellHeight="${config.size === '4x1' ? 1 : config.size === '4x2' ? 2 : 4}"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
`;

  const kotlinCode = `package ir.jalali.calendar.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import ir.jalali.calendar.MainActivity
import ir.jalali.calendar.R
import java.util.Calendar

class JalaliTransparentWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        fun updateWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val views = RemoteViews(context.packageName, R.layout.widget_jalali_transparent)
            val cal = Calendar.getInstance()
            val (jy, jm, jd) = JalaliConverter.fromGregorian(
                cal.get(Calendar.YEAR),
                cal.get(Calendar.MONTH) + 1,
                cal.get(Calendar.DAY_OF_MONTH)
            )
            val monthName = JalaliConverter.MONTHS[jm - 1]
            val weekdayName = JalaliConverter.weekdayName(cal.get(Calendar.DAY_OF_WEEK))
            val usePersianDigits = ${config.usePersianDigits ? 'true' : 'false'}

            val dateText = if (usePersianDigits) {
                JalaliConverter.toPersianDigits("$jd $monthName $jy")
            } else {
                "$jd $monthName $jy"
            }

            views.setTextViewText(R.id.txt_jalali_date, dateText)
            views.setTextViewText(R.id.txt_weekday, "$weekdayName · \${JalaliConverter.seasonName(jm)}")

            val intent = Intent(context, MainActivity::class.java)
            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
`;

  const converterKt = `package ir.jalali.calendar.widget

import java.util.Calendar

object JalaliConverter {
    val MONTHS = listOf(
        "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
        "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    )

    fun fromGregorian(gy: Int, gm: Int, gd: Int): Triple<Int, Int, Int> {
        val gdm = intArrayOf(0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334)
        val gy2 = if (gm > 2) gy + 1 else gy
        var days = 355666 + (365 * gy) + ((gy2 + 3) / 4) - ((gy2 + 99) / 100) + ((gy2 + 399) / 400) + gd + gdm[gm - 1]
        var jy = -1595 + (33 * (days / 12053))
        days %= 12053
        jy += 4 * (days / 1461)
        days %= 1461
        if (days > 365) {
            jy += (days - 1) / 365
            days = (days - 1) % 365
        }
        val jm = if (days < 186) 1 + (days / 31) else 7 + ((days - 186) / 30)
        val jd = 1 + if (days < 186) days % 31 else (days - 186) % 30
        return Triple(jy, jm, jd)
    }

    fun weekdayName(calendarDayOfWeek: Int): String = when (calendarDayOfWeek) {
        Calendar.SATURDAY -> "شنبه"
        Calendar.SUNDAY -> "یکشنبه"
        Calendar.MONDAY -> "دوشنبه"
        Calendar.TUESDAY -> "سه‌شنبه"
        Calendar.WEDNESDAY -> "چهارشنبه"
        Calendar.THURSDAY -> "پنج‌شنبه"
        Calendar.FRIDAY -> "جمعه"
        else -> ""
    }

    fun seasonName(jm: Int): String = when (jm) {
        in 1..3 -> "بهار"
        in 4..6 -> "تابستان"
        in 7..9 -> "پاییز"
        else -> "زمستان"
    }

    fun toPersianDigits(input: String): String {
        val fa = charArrayOf('۰','۱','۲','۳','۴','۵','۶','۷','۸','۹')
        return input.map { if (it in '0'..'9') fa[it - '0'] else it }.joinToString("")
    }
}
`;

  const manifestSnippet = `<!-- داخل تگ <application> در فایل AndroidManifest.xml قرار دهید -->
<receiver
    android:name=".widget.JalaliTransparentWidget"
    android:exported="true"
    android:label="تقویم جلالی شفاف">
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

  return { drawableXml, layoutXml, providerInfoXml, kotlinCode, converterKt, manifestSnippet };
}
