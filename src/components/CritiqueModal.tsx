import { X } from 'lucide-react';

interface CritiqueModalProps {
  open: boolean;
  onClose: () => void;
}

const PASSES = [
  {
    round: 'بازبینی اول — معماری، دقت تقویم و شفافیت',
    critiques: [
      'در تقویم‌های ایرانی، تبدیل هجری قمری صرفاً با الگوریتم جدولی گاهی ۱ روز با رویت هلال ایران اختلاف دارد.',
      'نمایش ویجت کاملاً شفاف روی تصاویر زمینه روشن بدون سایه و رنگ متن خودکار خوانایی خود را از دست می‌دهد.',
      'مناسبت چهارشنبه‌سوری ثابت نیست و در آخرین سه‌شنبه سال تغییر می‌کند.',
    ],
    fixes: [
      'موتور قمری ام‌القری با امکان تنظیم دستی اختلاف روز (±۲ روز) به تنظیمات اضافه شد.',
      'سایه متن پویا، حالت خودکار رنگ متن متناسب با پس‌زمینه و اسلایدر تاری شیشه به استودیوی ویجت اضافه شد.',
      'محاسبه پویای چهارشنبه‌سوری (آخرین سه‌شنبه هر سال شمسی و سال‌های کبیسه) پیاده‌سازی شد.',
    ],
  },
  {
    round: 'بازبینی دوم — تجربه کاربری اندروید و قابلیت‌های ضروری',
    critiques: [
      'جستجوی فارسی اگر کاربر حرف عربی «ي» یا «ك» یا بدون نیم‌فاصله بنویسد نتیجه درستی نمی‌داد.',
      'کاربر در ابزار تبدیل تاریخ فقط می‌توانست دو تاریخ را تبدیل کند و به محاسبه فاصله زمانی و سن دقیق هم نیاز دارد.',
      'برای استفاده واقعی روی اندروید، تنها داشتن پیش‌نمایش کافی نیست؛ کاربر باید بتواند برنامه را نصب و کد ویجت واقعی را دریافت کند.',
    ],
    fixes: [
      'نرمال‌سازی هوشمند حروف فارسی/عربی، ارقام و نیم‌فاصله در جستجوی مناسبت‌ها و یادداشت‌ها فعال شد.',
      'محاسبه‌گر فاصله بین دو تاریخ و محاسبه‌گر سن دقیق با روز تولد و شمارش معکوس تولد بعدی افزوده شد.',
      'پشتیبانی کامل PWA آفلاین (Manifest + Service Worker + آیکون‌های PNG) و تولیدکننده زنده کد Kotlin/XML ویجت شفاف اضافه شد.',
    ],
  },
  {
    round: 'بازبینی سوم — ظرافت بصری، دسترسی‌پذیری و واکنش‌گرایی',
    critiques: [
      'جهت حرکت بین ماه‌ها با لمس (Swipe) در زبان فارسی راست‌به‌چپ باید طبیعی و روان باشد و کلیدهای جهت‌نمای کیبورد هم کار کنند.',
      'کارت‌های شیشه‌ای نباید در زمینه خیلی روشن یا خیلی شفاف کنتراست خود را از دست بدهند.',
      'دسترسی سریع به دکمه «امروز»، نمایش تعطیلات رسمی فقط با رنگ نباید باشد (نیاز به برچسب متنی برای افراد دارای کوررنگی).',
    ],
    fixes: [
      'ژست لمسی تغییر ماه، کلیدهای جهت‌نما و انتخابگر سریع سال/ماه با پشتیبانی سال کبیسه تنظیم شد.',
      'لایه کنتراست پویا (Scrim) هماهنگ با تم تاریک/روشن هر تصویر زمینه و دوحالته کامل رنگ‌ها فعال گردید.',
      'تمام روزهای تعطیل علاوه بر رنگ مرجانی، در پنل جزئیات و فهرست مناسبت‌ها با برچسب متنی «تعطیل رسمی» و راهنمای شبکه مشخص شدند.',
    ],
  },
];

export function CritiqueModal({ open, onClose }: CritiqueModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl glass-modal p-5 sm:p-6 space-y-5 max-h-[88dvh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="گزارش سه مرحله بازبینی"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              گزارش ۳ مرحله بازبینی و رفع ایراد
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              خلاصه ایراداتی که در سه دور نقد سخت‌گیرانه شناسایی و برطرف شدند.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="w-10 h-10 rounded-xl glass-subtle flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {PASSES.map((pass) => (
            <div key={pass.round} className="glass-subtle rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-teal-700 dark:text-teal-300">
                {pass.round}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                <div>
                  <div className="font-semibold text-rose-700 dark:text-rose-300 mb-1.5">
                    ایرادات شناسایی‌شده
                  </div>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-200 list-disc pr-4">
                    {pass.critiques.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-semibold text-emerald-700 dark:text-emerald-300 mb-1.5">
                    اصلاحات انجام‌شده
                  </div>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-200 list-disc pr-4">
                    {pass.fixes.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
