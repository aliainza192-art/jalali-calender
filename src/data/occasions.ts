import type { JalaliDate, Occasion, ResolvedOccasion } from '../types/calendar';
import {
  addJalaliDays,
  getJalaliWeekday,
  getPersianWeekday,
  gregorianToHijri,
  isLastDayOfHijriMonth,
  jalaliMonthLength,
  jalaliToGregorian,
} from '../utils/jalali';

export const CATEGORY_LABELS: Record<Occasion['category'], string> = {
  national: 'ملی',
  ancient: 'باستانی و فرهنگی',
  religious: 'مذهبی',
  international: 'جهانی',
};

// Official Iranian Calendar Occasions & Holidays (تقویم رسمی ایران / مرکز تقویم مؤسسه ژئوفیزیک دانشگاه تهران / time.ir)
export const OCCASIONS: Occasion[] = [
  // Official Solar Hijri Holidays (Iran)
  { id: 'j-1-1', calendar: 'jalali', month: 1, day: 1, title: 'جشن نوروز / جشن سال نو', category: 'national', isHoliday: true },
  { id: 'j-1-2', calendar: 'jalali', month: 1, day: 2, title: 'عید نوروز', category: 'national', isHoliday: true },
  { id: 'j-1-3', calendar: 'jalali', month: 1, day: 3, title: 'عید نوروز', category: 'national', isHoliday: true },
  { id: 'j-1-4', calendar: 'jalali', month: 1, day: 4, title: 'عید نوروز', category: 'national', isHoliday: true },
  { id: 'j-1-12', calendar: 'jalali', month: 1, day: 12, title: 'روز جمهوری اسلامی ایران', category: 'national', isHoliday: true },
  { id: 'j-1-13', calendar: 'jalali', month: 1, day: 13, title: 'روز طبیعت (سیزده‌به‌در)', category: 'ancient', isHoliday: true },
  { id: 'j-3-14', calendar: 'jalali', month: 3, day: 14, title: 'رحلت حضرت امام خمینی (ره)', category: 'national', isHoliday: true },
  { id: 'j-3-15', calendar: 'jalali', month: 3, day: 15, title: 'قیام خونین ۱۵ خرداد', category: 'national', isHoliday: true },
  { id: 'j-11-22', calendar: 'jalali', month: 11, day: 22, title: 'پیروزی انقلاب اسلامی ایران', category: 'national', isHoliday: true },
  { id: 'j-12-29', calendar: 'jalali', month: 12, day: 29, title: 'روز ملی شدن صنعت نفت ایران', category: 'national', isHoliday: true },

  // Iranian Official National, Cultural & Ancient Solar Hijri Occasions
  { id: 'j-1-6', calendar: 'jalali', month: 1, day: 6, title: 'زادروز اشو زرتشت', category: 'ancient', isHoliday: false },
  { id: 'j-1-19', calendar: 'jalali', month: 1, day: 19, title: 'فروردینگان (جشن فروردین)', category: 'ancient', isHoliday: false },
  { id: 'j-1-20', calendar: 'jalali', month: 1, day: 20, title: 'روز ملی فناوری هسته‌ای', category: 'national', isHoliday: false },
  { id: 'j-1-25', calendar: 'jalali', month: 1, day: 25, title: 'روز بزرگداشت عطار نیشابوری', category: 'ancient', isHoliday: false },
  { id: 'j-1-29', calendar: 'jalali', month: 1, day: 29, title: 'روز ارتش جمهوری اسلامی ایران', category: 'national', isHoliday: false },
  { id: 'j-2-1', calendar: 'jalali', month: 2, day: 1, title: 'روز بزرگداشت سعدی و روز نثر فارسی', category: 'ancient', isHoliday: false },
  { id: 'j-2-2', calendar: 'jalali', month: 2, day: 2, title: 'روز زمین پاک', category: 'international', isHoliday: false },
  { id: 'j-2-3', calendar: 'jalali', month: 2, day: 3, title: 'روز بزرگداشت شیخ بهایی و روز معماری', category: 'ancient', isHoliday: false },
  { id: 'j-2-10', calendar: 'jalali', month: 2, day: 10, title: 'روز ملی خلیج فارس', category: 'national', isHoliday: false },
  { id: 'j-2-12', calendar: 'jalali', month: 2, day: 12, title: 'شهادت استاد مرتضی مطهری و روز معلم', category: 'national', isHoliday: false },
  { id: 'j-2-25', calendar: 'jalali', month: 2, day: 25, title: 'بزرگداشت حکیم ابوالقاسم فردوسی و روز پاسداشت زبان فارسی', category: 'ancient', isHoliday: false },
  { id: 'j-2-27', calendar: 'jalali', month: 2, day: 27, title: 'روز ارتباطات و روابط عمومی', category: 'national', isHoliday: false },
  { id: 'j-2-28', calendar: 'jalali', month: 2, day: 28, title: 'بزرگداشت حکیم عمر خیام', category: 'ancient', isHoliday: false },
  { id: 'j-3-1', calendar: 'jalali', month: 3, day: 1, title: 'بزرگداشت ملاصدرا و روز بهره‌وری', category: 'ancient', isHoliday: false },
  { id: 'j-3-3', calendar: 'jalali', month: 3, day: 3, title: 'فتح خرمشهر و روز مقاومت، ایثار و پیروزی', category: 'national', isHoliday: false },
  { id: 'j-3-6', calendar: 'jalali', month: 3, day: 6, title: 'خردادگان', category: 'ancient', isHoliday: false },
  { id: 'j-3-29', calendar: 'jalali', month: 3, day: 29, title: 'درگذشت دکتر علی شریعتی', category: 'national', isHoliday: false },
  { id: 'j-3-31', calendar: 'jalali', month: 3, day: 31, title: 'شهادت دکتر مصطفی چمران', category: 'national', isHoliday: false },
  { id: 'j-4-1', calendar: 'jalali', month: 4, day: 1, title: 'روز اصناف و جشن آب‌پاشونک', category: 'ancient', isHoliday: false },
  { id: 'j-4-7', calendar: 'jalali', month: 4, day: 7, title: 'روز قوه قضاییه', category: 'national', isHoliday: false },
  { id: 'j-4-10', calendar: 'jalali', month: 4, day: 10, title: 'روز صنعت و معدن', category: 'national', isHoliday: false },
  { id: 'j-4-13', calendar: 'jalali', month: 4, day: 13, title: 'جشن تیرگان', category: 'ancient', isHoliday: false },
  { id: 'j-4-14', calendar: 'jalali', month: 4, day: 14, title: 'روز قلم', category: 'national', isHoliday: false },
  { id: 'j-4-18', calendar: 'jalali', month: 4, day: 18, title: 'روز ادبیات کودکان و نوجوانان', category: 'national', isHoliday: false },
  { id: 'j-4-22', calendar: 'jalali', month: 4, day: 22, title: 'بزرگداشت خوارزمی و روز فناوری اطلاعات', category: 'national', isHoliday: false },
  { id: 'j-5-7', calendar: 'jalali', month: 5, day: 7, title: 'امردادگان (جشن امرداد)', category: 'ancient', isHoliday: false },
  { id: 'j-5-8', calendar: 'jalali', month: 5, day: 8, title: 'بزرگداشت شیخ شهاب‌الدین سهروردی', category: 'ancient', isHoliday: false },
  { id: 'j-5-14', calendar: 'jalali', month: 5, day: 14, title: 'صدور فرمان مشروطیت', category: 'national', isHoliday: false },
  { id: 'j-5-17', calendar: 'jalali', month: 5, day: 17, title: 'روز خبرنگار', category: 'national', isHoliday: false },
  { id: 'j-6-1', calendar: 'jalali', month: 6, day: 1, title: 'بزرگداشت ابوعلی سینا و روز پزشک', category: 'national', isHoliday: false },
  { id: 'j-6-4', calendar: 'jalali', month: 6, day: 4, title: 'شهریورگان (جشن شهریور)', category: 'ancient', isHoliday: false },
  { id: 'j-6-5', calendar: 'jalali', month: 6, day: 5, title: 'بزرگداشت محمدبن زکریای رازی و روز داروساز', category: 'national', isHoliday: false },
  { id: 'j-6-8', calendar: 'jalali', month: 6, day: 8, title: 'روز مبارزه با تروریسم', category: 'national', isHoliday: false },
  { id: 'j-6-11', calendar: 'jalali', month: 6, day: 11, title: 'روز ملی صنعت چاپ', category: 'national', isHoliday: false },
  { id: 'j-6-12', calendar: 'jalali', month: 6, day: 12, title: 'شهادت رئیسعلی دلواری (روز مبارزه با استعمار)', category: 'national', isHoliday: false },
  { id: 'j-6-13', calendar: 'jalali', month: 6, day: 13, title: 'بزرگداشت ابوریحان بیرونی', category: 'ancient', isHoliday: false },
  { id: 'j-6-21', calendar: 'jalali', month: 6, day: 21, title: 'روز سینما', category: 'national', isHoliday: false },
  { id: 'j-6-27', calendar: 'jalali', month: 6, day: 27, title: 'روز شعر و ادب فارسی و بزرگداشت استاد شهریار', category: 'ancient', isHoliday: false },
  { id: 'j-6-31', calendar: 'jalali', month: 6, day: 31, title: 'آغاز هفته دفاع مقدس', category: 'national', isHoliday: false },
  { id: 'j-7-1', calendar: 'jalali', month: 7, day: 1, title: 'آغاز سال تحصیلی و فصل پاییز', category: 'national', isHoliday: false },
  { id: 'j-7-7', calendar: 'jalali', month: 7, day: 7, title: 'روز آتش‌نشانی و ایمنی / بزرگداشت شمس تبریزی', category: 'national', isHoliday: false },
  { id: 'j-7-8', calendar: 'jalali', month: 7, day: 8, title: 'بزرگداشت مولوی', category: 'ancient', isHoliday: false },
  { id: 'j-7-10', calendar: 'jalali', month: 7, day: 10, title: 'جشن مهرگان', category: 'ancient', isHoliday: false },
  { id: 'j-7-13', calendar: 'jalali', month: 7, day: 13, title: 'روز نیروی انتظامی', category: 'national', isHoliday: false },
  { id: 'j-7-14', calendar: 'jalali', month: 7, day: 14, title: 'روز دامپزشکی', category: 'national', isHoliday: false },
  { id: 'j-7-16', calendar: 'jalali', month: 7, day: 16, title: 'روز جهانی کودک', category: 'international', isHoliday: false },
  { id: 'j-7-20', calendar: 'jalali', month: 7, day: 20, title: 'بزرگداشت حافظ', category: 'ancient', isHoliday: false },
  { id: 'j-7-26', calendar: 'jalali', month: 7, day: 26, title: 'روز تربیت بدنی و ورزش', category: 'national', isHoliday: false },
  { id: 'j-8-1', calendar: 'jalali', month: 8, day: 1, title: 'بزرگداشت ابوالفضل بیهقی و روز آمار', category: 'ancient', isHoliday: false },
  { id: 'j-8-7', calendar: 'jalali', month: 8, day: 7, title: 'روز بزرگداشت کوروش بزرگ', category: 'ancient', isHoliday: false },
  { id: 'j-8-8', calendar: 'jalali', month: 8, day: 8, title: 'روز نوجوان و بسیج دانش‌آموزی', category: 'national', isHoliday: false },
  { id: 'j-8-10', calendar: 'jalali', month: 8, day: 10, title: 'جشن آبانگان', category: 'ancient', isHoliday: false },
  { id: 'j-8-13', calendar: 'jalali', month: 8, day: 13, title: 'روز دانش‌آموز', category: 'national', isHoliday: false },
  { id: 'j-8-14', calendar: 'jalali', month: 8, day: 14, title: 'روز فرهنگ عمومی', category: 'national', isHoliday: false },
  { id: 'j-8-24', calendar: 'jalali', month: 8, day: 24, title: 'روز کتاب، کتاب‌خوانی و کتابدار', category: 'national', isHoliday: false },
  { id: 'j-8-30', calendar: 'jalali', month: 8, day: 30, title: 'بزرگداشت فارابی و روز حکمت و فلسفه', category: 'ancient', isHoliday: false },
  { id: 'j-9-5', calendar: 'jalali', month: 9, day: 5, title: 'روز بسیج مستضعفان', category: 'national', isHoliday: false },
  { id: 'j-9-7', calendar: 'jalali', month: 9, day: 7, title: 'روز نیروی دریایی ارتش', category: 'national', isHoliday: false },
  { id: 'j-9-9', calendar: 'jalali', month: 9, day: 9, title: 'جشن آذرگان', category: 'ancient', isHoliday: false },
  { id: 'j-9-10', calendar: 'jalali', month: 9, day: 10, title: 'شهادت آیت‌الله مدرس و روز مجلس', category: 'national', isHoliday: false },
  { id: 'j-9-12', calendar: 'jalali', month: 9, day: 12, title: 'روز قانون اساسی جمهوری اسلامی ایران', category: 'national', isHoliday: false },
  { id: 'j-9-15', calendar: 'jalali', month: 9, day: 15, title: 'روز حسابدار', category: 'national', isHoliday: false },
  { id: 'j-9-16', calendar: 'jalali', month: 9, day: 16, title: 'روز دانشجو', category: 'national', isHoliday: false },
  { id: 'j-9-25', calendar: 'jalali', month: 9, day: 25, title: 'روز پژوهش و فناوری', category: 'national', isHoliday: false },
  { id: 'j-9-26', calendar: 'jalali', month: 9, day: 26, title: 'روز حمل‌ونقل و رانندگان', category: 'national', isHoliday: false },
  { id: 'j-9-27', calendar: 'jalali', month: 9, day: 27, title: 'روز وحدت حوزه و دانشگاه', category: 'national', isHoliday: false },
  { id: 'j-9-30', calendar: 'jalali', month: 9, day: 30, title: 'شب یلدا (چله)', category: 'ancient', isHoliday: false },
  { id: 'j-10-1', calendar: 'jalali', month: 10, day: 1, title: 'آغاز زمستان و جشن خرم‌روز (دیگان)', category: 'ancient', isHoliday: false },
  { id: 'j-10-3', calendar: 'jalali', month: 10, day: 3, title: 'روز ملی ثبت احوال', category: 'national', isHoliday: false },
  { id: 'j-10-4', calendar: 'jalali', month: 10, day: 4, title: 'بزرگداشت رودکی', category: 'ancient', isHoliday: false },
  { id: 'j-10-5', calendar: 'jalali', month: 10, day: 5, title: 'روز ایمنی در برابر زلزله', category: 'national', isHoliday: false },
  { id: 'j-10-8', calendar: 'jalali', month: 10, day: 8, title: 'دومین جشن دیگان', category: 'ancient', isHoliday: false },
  { id: 'j-10-9', calendar: 'jalali', month: 10, day: 9, title: 'روز بصیرت و میثاق امت با ولایت', category: 'national', isHoliday: false },
  { id: 'j-10-13', calendar: 'jalali', month: 10, day: 13, title: 'شهادت سردار قاسم سلیمانی و روز جهانی مقاومت', category: 'national', isHoliday: false },
  { id: 'j-10-17', calendar: 'jalali', month: 10, day: 17, title: 'بزرگداشت خواجوی کرمانی و روز کرمان', category: 'ancient', isHoliday: false },
  { id: 'j-10-19', calendar: 'jalali', month: 10, day: 19, title: 'قیام خونین مردم قم', category: 'national', isHoliday: false },
  { id: 'j-10-20', calendar: 'jalali', month: 10, day: 20, title: 'شهادت میرزا تقی‌خان امیرکبیر', category: 'national', isHoliday: false },
  { id: 'j-10-29', calendar: 'jalali', month: 10, day: 29, title: 'روز هوای پاک', category: 'national', isHoliday: false },
  { id: 'j-11-1', calendar: 'jalali', month: 11, day: 1, title: 'بزرگداشت خاقانی شروانی / زادروز فردوسی', category: 'ancient', isHoliday: false },
  { id: 'j-11-2', calendar: 'jalali', month: 11, day: 2, title: 'بهمنگان (جشن بهمن)', category: 'ancient', isHoliday: false },
  { id: 'j-11-10', calendar: 'jalali', month: 11, day: 10, title: 'جشن سده', category: 'ancient', isHoliday: false },
  { id: 'j-11-12', calendar: 'jalali', month: 11, day: 12, title: 'بازگشت امام خمینی (ره) و آغاز دهه فجر', category: 'national', isHoliday: false },
  { id: 'j-11-14', calendar: 'jalali', month: 11, day: 14, title: 'روز فناوری فضایی', category: 'national', isHoliday: false },
  { id: 'j-11-19', calendar: 'jalali', month: 11, day: 19, title: 'روز نیروی هوایی ارتش', category: 'national', isHoliday: false },
  { id: 'j-11-29', calendar: 'jalali', month: 11, day: 29, title: 'قیام مردم تبریز و روز اقتصاد مقاومتی', category: 'national', isHoliday: false },
  { id: 'j-12-5', calendar: 'jalali', month: 12, day: 5, title: 'بزرگداشت خواجه‌نصیرالدین طوسی و روز مهندس / جشن سپندارمذگان', category: 'national', isHoliday: false },
  { id: 'j-12-14', calendar: 'jalali', month: 12, day: 14, title: 'روز احسان و نیکوکاری', category: 'national', isHoliday: false },
  { id: 'j-12-15', calendar: 'jalali', month: 12, day: 15, title: 'روز درختکاری', category: 'national', isHoliday: false },
  { id: 'j-12-21', calendar: 'jalali', month: 12, day: 21, title: 'بزرگداشت نظامی گنجوی', category: 'ancient', isHoliday: false },
  { id: 'j-12-22', calendar: 'jalali', month: 12, day: 22, title: 'روز بزرگداشت شهدا', category: 'national', isHoliday: false },
  { id: 'j-12-25', calendar: 'jalali', month: 12, day: 25, title: 'بزرگداشت پروین اعتصامی / پایان سرایش شاهنامه', category: 'ancient', isHoliday: false },

  // Official Lunar Hijri Holidays & Key Religious Occasions (Iran Official Calendar)
  { id: 'h-1-1', calendar: 'hijri', month: 1, day: 1, title: 'آغاز سال هجری قمری', category: 'religious', isHoliday: false },
  { id: 'h-1-9', calendar: 'hijri', month: 1, day: 9, title: 'تاسوعای حسینی', category: 'religious', isHoliday: true },
  { id: 'h-1-10', calendar: 'hijri', month: 1, day: 10, title: 'عاشورای حسینی', category: 'religious', isHoliday: true },
  { id: 'h-1-12', calendar: 'hijri', month: 1, day: 12, title: 'شهادت امام زین‌العابدین (ع)', category: 'religious', isHoliday: false },
  { id: 'h-2-20', calendar: 'hijri', month: 2, day: 20, title: 'اربعین حسینی', category: 'religious', isHoliday: true },
  { id: 'h-2-28', calendar: 'hijri', month: 2, day: 28, title: 'رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)', category: 'religious', isHoliday: true },
  // Note: شهادت امام رضا (ع) is dynamically placed on the LAST day of Safar (29 or 30) below!
  { id: 'h-3-1', calendar: 'hijri', month: 3, day: 1, title: 'هجرت پیامبر اکرم (ص) از مکه به مدینه', category: 'religious', isHoliday: false },
  { id: 'h-3-8', calendar: 'hijri', month: 3, day: 8, title: 'شهادت امام حسن عسکری (ع)', category: 'religious', isHoliday: true },
  { id: 'h-3-17', calendar: 'hijri', month: 3, day: 17, title: 'میلاد پیامبر اکرم (ص) و امام جعفر صادق (ع)', category: 'religious', isHoliday: true },
  { id: 'h-5-5', calendar: 'hijri', month: 5, day: 5, title: 'ولادت حضرت زینب (س) و روز پرستار', category: 'religious', isHoliday: false },
  { id: 'h-5-13', calendar: 'hijri', month: 5, day: 13, title: 'شهادت حضرت فاطمه زهرا (س) به روایتی', category: 'religious', isHoliday: false },
  { id: 'h-6-3', calendar: 'hijri', month: 6, day: 3, title: 'شهادت حضرت فاطمه زهرا (س)', category: 'religious', isHoliday: true },
  { id: 'h-6-13', calendar: 'hijri', month: 6, day: 13, title: 'وفات حضرت ام‌البنین (س) و روز تکریم مادران و همسران شهدا', category: 'religious', isHoliday: false },
  { id: 'h-6-20', calendar: 'hijri', month: 6, day: 20, title: 'ولادت حضرت فاطمه زهرا (س) و روز زن و مادر', category: 'religious', isHoliday: false },
  { id: 'h-7-1', calendar: 'hijri', month: 7, day: 1, title: 'ولادت امام محمد باقر (ع)', category: 'religious', isHoliday: false },
  { id: 'h-7-3', calendar: 'hijri', month: 7, day: 3, title: 'شهادت امام علی النقی الهادی (ع)', category: 'religious', isHoliday: false },
  { id: 'h-7-10', calendar: 'hijri', month: 7, day: 10, title: 'ولادت امام محمد تقی (ع)', category: 'religious', isHoliday: false },
  { id: 'h-7-13', calendar: 'hijri', month: 7, day: 13, title: 'ولادت امام علی (ع) و روز پدر', category: 'religious', isHoliday: true },
  { id: 'h-7-15', calendar: 'hijri', month: 7, day: 15, title: 'وفات حضرت زینب (س)', category: 'religious', isHoliday: false },
  { id: 'h-7-25', calendar: 'hijri', month: 7, day: 25, title: 'شهادت امام موسی کاظم (ع)', category: 'religious', isHoliday: false },
  { id: 'h-7-27', calendar: 'hijri', month: 7, day: 27, title: 'عید مبعث حضرت رسول اکرم (ص)', category: 'religious', isHoliday: true },
  { id: 'h-8-3', calendar: 'hijri', month: 8, day: 3, title: 'ولادت امام حسین (ع) و روز پاسدار', category: 'religious', isHoliday: false },
  { id: 'h-8-4', calendar: 'hijri', month: 8, day: 4, title: 'ولادت حضرت ابوالفضل العباس (ع) و روز جانباز', category: 'religious', isHoliday: false },
  { id: 'h-8-5', calendar: 'hijri', month: 8, day: 5, title: 'ولادت امام زین‌العابدین (ع)', category: 'religious', isHoliday: false },
  { id: 'h-8-11', calendar: 'hijri', month: 8, day: 11, title: 'ولادت حضرت علی‌اکبر (ع) و روز جوان', category: 'religious', isHoliday: false },
  { id: 'h-8-15', calendar: 'hijri', month: 8, day: 15, title: 'ولادت حضرت قائم (عج) — نیمه شعبان', category: 'religious', isHoliday: true },
  { id: 'h-9-1', calendar: 'hijri', month: 9, day: 1, title: 'آغاز ماه مبارک رمضان', category: 'religious', isHoliday: false },
  { id: 'h-9-10', calendar: 'hijri', month: 9, day: 10, title: 'وفات حضرت خدیجه (س)', category: 'religious', isHoliday: false },
  { id: 'h-9-15', calendar: 'hijri', month: 9, day: 15, title: 'ولادت امام حسن مجتبی (ع) و روز اکرام', category: 'religious', isHoliday: false },
  { id: 'h-9-19', calendar: 'hijri', month: 9, day: 19, title: 'ضربت خوردن امام علی (ع) و شب قدر', category: 'religious', isHoliday: false },
  { id: 'h-9-21', calendar: 'hijri', month: 9, day: 21, title: 'شهادت حضرت علی (ع)', category: 'religious', isHoliday: true },
  { id: 'h-9-23', calendar: 'hijri', month: 9, day: 23, title: 'شب قدر', category: 'religious', isHoliday: false },
  { id: 'h-10-1', calendar: 'hijri', month: 10, day: 1, title: 'عید سعید فطر', category: 'religious', isHoliday: true },
  { id: 'h-10-2', calendar: 'hijri', month: 10, day: 2, title: 'تعطیل به مناسبت عید سعید فطر', category: 'religious', isHoliday: true },
  { id: 'h-10-25', calendar: 'hijri', month: 10, day: 25, title: 'شهادت امام جعفر صادق (ع)', category: 'religious', isHoliday: true },
  { id: 'h-11-1', calendar: 'hijri', month: 11, day: 1, title: 'ولادت حضرت معصومه (س) و روز دختران', category: 'religious', isHoliday: false },
  { id: 'h-11-11', calendar: 'hijri', month: 11, day: 11, title: 'ولادت امام رضا (ع)', category: 'religious', isHoliday: false },
  { id: 'h-11-29', calendar: 'hijri', month: 11, day: 29, title: 'شهادت امام محمد تقی (ع)', category: 'religious', isHoliday: false },
  { id: 'h-12-1', calendar: 'hijri', month: 12, day: 1, title: 'سالروز ازدواج حضرت علی (ع) و حضرت فاطمه (س)', category: 'religious', isHoliday: false },
  { id: 'h-12-7', calendar: 'hijri', month: 12, day: 7, title: 'شهادت امام محمد باقر (ع)', category: 'religious', isHoliday: false },
  { id: 'h-12-9', calendar: 'hijri', month: 12, day: 9, title: 'روز عرفه', category: 'religious', isHoliday: false },
  { id: 'h-12-10', calendar: 'hijri', month: 12, day: 10, title: 'عید سعید قربان', category: 'religious', isHoliday: true },
  { id: 'h-12-18', calendar: 'hijri', month: 12, day: 18, title: 'عید سعید غدیر خم', category: 'religious', isHoliday: true },

  // Key International Days
  { id: 'g-1-1', calendar: 'gregorian', month: 1, day: 1, title: 'آغاز سال نو میلادی', category: 'international', isHoliday: false },
  { id: 'g-2-14', calendar: 'gregorian', month: 2, day: 14, title: 'روز دوستی و محبت', category: 'international', isHoliday: false },
  { id: 'g-3-8', calendar: 'gregorian', month: 3, day: 8, title: 'روز جهانی زنان', category: 'international', isHoliday: false },
  { id: 'g-3-22', calendar: 'gregorian', month: 3, day: 22, title: 'روز جهانی آب', category: 'international', isHoliday: false },
  { id: 'g-4-7', calendar: 'gregorian', month: 4, day: 7, title: 'روز جهانی سلامت', category: 'international', isHoliday: false },
  { id: 'g-4-22', calendar: 'gregorian', month: 4, day: 22, title: 'روز جهانی زمین', category: 'international', isHoliday: false },
  { id: 'g-5-1', calendar: 'gregorian', month: 5, day: 1, title: 'روز جهانی کارگر', category: 'international', isHoliday: false },
  { id: 'g-5-18', calendar: 'gregorian', month: 5, day: 18, title: 'روز جهانی موزه', category: 'international', isHoliday: false },
  { id: 'g-6-5', calendar: 'gregorian', month: 6, day: 5, title: 'روز جهانی محیط زیست', category: 'international', isHoliday: false },
  { id: 'g-8-19', calendar: 'gregorian', month: 8, day: 19, title: 'روز جهانی عکاسی', category: 'international', isHoliday: false },
  { id: 'g-9-13', calendar: 'gregorian', month: 9, day: 13, title: 'روز برنامه‌نویس', category: 'international', isHoliday: false },
  { id: 'g-9-21', calendar: 'gregorian', month: 9, day: 21, title: 'روز جهانی صلح', category: 'international', isHoliday: false },
  { id: 'g-9-27', calendar: 'gregorian', month: 9, day: 27, title: 'روز جهانی گردشگری', category: 'international', isHoliday: false },
  { id: 'g-10-5', calendar: 'gregorian', month: 10, day: 5, title: 'روز جهانی معلم', category: 'international', isHoliday: false },
  { id: 'g-11-20', calendar: 'gregorian', month: 11, day: 20, title: 'روز جهانی کودک (یونیسف)', category: 'international', isHoliday: false },
  { id: 'g-12-25', calendar: 'gregorian', month: 12, day: 25, title: 'جشن کریسمس و میلاد حضرت عیسی مسیح (ع)', category: 'international', isHoliday: false },
];

// Fast lookup maps for solar/hijri/gregorian occasions
const jalaliMap = new Map<string, Occasion[]>();
const hijriMap = new Map<string, Occasion[]>();
const gregorianMap = new Map<string, Occasion[]>();

for (const occ of OCCASIONS) {
  const key = `${occ.month}-${occ.day}`;
  const target =
    occ.calendar === 'jalali'
      ? jalaliMap
      : occ.calendar === 'hijri'
      ? hijriMap
      : gregorianMap;
  const list = target.get(key) || [];
  list.push(occ);
  target.set(key, list);
}

export function getOccasionsForDate(
  j: JalaliDate,
  hijriOffset = 0
): ResolvedOccasion[] {
  const g = jalaliToGregorian(j.jy, j.jm, j.jd);
  const h = gregorianToHijri(g.gy, g.gm, g.gd, hijriOffset);
  const wd = getPersianWeekday(g.gy, g.gm, g.gd);

  const matches: Occasion[] = [
    ...(jalaliMap.get(`${j.jm}-${j.jd}`) || []),
    ...(hijriMap.get(`${h.hm}-${h.hd}`) || []),
    ...(gregorianMap.get(`${g.gm}-${g.gd}`) || []),
  ];

  // Dynamic: شهادت امام رضا (ع) — always observed on the LAST day of Safar (29 or 30 Safar)
  if (h.hm === 2 && isLastDayOfHijriMonth(g.gy, g.gm, g.gd, hijriOffset)) {
    matches.push({
      id: 'h-2-last-imam-reza',
      calendar: 'hijri',
      month: 2,
      day: h.hd,
      title: 'شهادت امام رضا (ع)',
      category: 'religious',
      isHoliday: true,
    });
  }

  // Dynamic: شب چهارشنبه‌سوری — last Tuesday evening of the Jalali year
  const lastDayOfYear = jalaliMonthLength(j.jy, 12);
  if (j.jm === 12) {
    const lastDayWd = getJalaliWeekday(j.jy, 12, lastDayOfYear);
    const offsetBack = (lastDayWd - 3 + 7) % 7;
    const chaharshanbeDay = lastDayOfYear - offsetBack;
    if (j.jd === chaharshanbeDay) {
      matches.push({
        id: 'j-chaharshanbe-suri',
        calendar: 'jalali',
        month: 12,
        day: chaharshanbeDay,
        title: 'شب چهارشنبه‌سوری',
        category: 'ancient',
        isHoliday: false,
      });
    }
  }

  return matches.map((occ) => ({
    ...occ,
    jalali: j,
    gregorian: g,
    hijri: h,
    weekdayIndex: wd,
  }));
}

export function hasHolidayOnDate(j: JalaliDate, hijriOffset = 0): boolean {
  const wd = getJalaliWeekday(j.jy, j.jm, j.jd);
  if (wd === 6) return true; // Friday
  return getOccasionsForDate(j, hijriOffset).some((o) => o.isHoliday);
}

export function getYearOccasions(jy: number, hijriOffset = 0): ResolvedOccasion[] {
  const list: ResolvedOccasion[] = [];
  for (let jm = 1; jm <= 12; jm += 1) {
    const len = jalaliMonthLength(jy, jm);
    for (let jd = 1; jd <= len; jd += 1) {
      const occs = getOccasionsForDate({ jy, jm, jd }, hijriOffset);
      if (occs.length > 0) {
        list.push(...occs);
      }
    }
  }
  return list;
}

export function getMonthOccasions(jy: number, jm: number, hijriOffset = 0): ResolvedOccasion[] {
  const list: ResolvedOccasion[] = [];
  const len = jalaliMonthLength(jy, jm);
  for (let jd = 1; jd <= len; jd += 1) {
    list.push(...getOccasionsForDate({ jy, jm, jd }, hijriOffset));
  }
  return list;
}

export function getNextOfficialHoliday(
  from: JalaliDate,
  hijriOffset = 0
): { occasion: ResolvedOccasion; daysAway: number } | null {
  for (let i = 1; i <= 180; i += 1) {
    const d = addJalaliDays(from, i);
    const holidays = getOccasionsForDate(d, hijriOffset).filter((o) => o.isHoliday);
    if (holidays.length > 0) {
      return { occasion: holidays[0], daysAway: i };
    }
  }
  return null;
}
