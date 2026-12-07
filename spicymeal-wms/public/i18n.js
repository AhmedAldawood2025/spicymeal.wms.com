'use strict';
/* SpicyMeal WMS — Arabic interface.
   The screens are written in English. When Arabic is chosen, every piece of text that appears on the page
   (including messages from the server) is looked up in AR below and replaced. Data such as item, branch
   and people names is left as it is. Numbers in a phrase are matched with {n}. */

const LANG_KEY = 'wms_lang';
const getLang = () => { try { return localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'en'; } catch { return 'en'; } };
const LANG = getLang();

const AR = {
  // ── general ──
  'SpicyMeal': 'سبايسي ميل', 'Warehouse Management': 'إدارة المستودع', 'Loading…': 'جارٍ التحميل…', 'Loading': 'جارٍ التحميل',
  'Daily branch orders, picking, deliveries and stock': 'طلبات الفروع اليومية والتجهيز والتوصيل والمخزون',
  'in one place.': 'في مكان واحد.',
  'Sign in': 'تسجيل الدخول', 'Sign out': 'تسجيل الخروج', 'Username': 'اسم المستخدم', 'Password': 'كلمة المرور',
  'Use the account provided by the warehouse.': 'استخدم الحساب الذي زوّدك به المستودع.',
  'Wrong username or password': 'اسم المستخدم أو كلمة المرور غير صحيحة',
  'Choose your password': 'اختر كلمة المرور', 'Save and continue': 'حفظ ومتابعة', 'Temporary password': 'كلمة المرور المؤقتة',
  'New password': 'كلمة المرور الجديدة', 'Type the new password again': 'أعد كتابة كلمة المرور الجديدة', 'Password saved': 'تم حفظ كلمة المرور',
  'At least 8 characters. Don’t share it with anyone.': '8 أحرف على الأقل. لا تشاركها مع أحد.',
  'You signed in with a temporary password. Choose your own to continue.': 'دخلت بكلمة مرور مؤقتة. اختر كلمة مرورك للمتابعة.',
  'The two new passwords are not the same': 'كلمتا المرور الجديدتان غير متطابقتين',
  'Please choose a new password first': 'يرجى اختيار كلمة مرور جديدة أولًا',
  'Choose a password different from the current one': 'اختر كلمة مرور مختلفة عن الحالية', 'That password is too easy to guess': 'كلمة المرور هذه سهلة التخمين',
  'This browser blocks saved settings, so the language cannot be switched here.': 'هذا المتصفح يمنع حفظ الإعدادات، لذلك لا يمكن تغيير اللغة هنا.',
  'Too many wrong attempts. Try again in {n} minutes.': 'محاولات خاطئة كثيرة. حاول مرة أخرى بعد {n} دقيقة.', 'Please sign in': 'يرجى تسجيل الدخول',
  'You do not have access to this': 'ليس لديك صلاحية لهذا', 'Not found': 'غير موجود', 'Invalid data': 'بيانات غير صحيحة',
  'Unexpected server error': 'خطأ غير متوقع في الخادم', 'Invalid JSON': 'بيانات غير صالحة', 'Request too large': 'الطلب كبير جدًا',
  'Content-Type must be application/json': 'نوع المحتوى يجب أن يكون JSON',
  'Language': 'اللغة', 'English': 'English', 'العربية': 'العربية',
  'Home': 'الرئيسية', 'Back': 'رجوع', 'Cancel': 'إلغاء', 'Confirm': 'تأكيد', 'Save': 'حفظ', 'Saved': 'تم الحفظ', 'Edit': 'تعديل',
  'Close': 'إغلاق', 'Add': 'إضافة', 'Remove': 'إزالة', 'Update': 'تحديث', 'Refresh': 'تحديث', 'Search': 'بحث', 'Show': 'عرض',
  'Show all': 'عرض الكل', 'Continue': 'متابعة', 'Keep': 'إبقاء', 'Return': 'إرجاع', 'Review': 'مراجعة', 'Details': 'التفاصيل',
  'View details': 'عرض التفاصيل', 'History': 'السجل', 'Notes': 'ملاحظات', 'Note': 'ملاحظة', 'Write a note': 'اكتب ملاحظة',
  'Add note': 'إضافة ملاحظة', 'Add a note or update': 'أضف ملاحظة أو تحديثًا', 'No notes yet.': 'لا توجد ملاحظات بعد.',
  'None': 'لا يوجد', 'none': 'لا يوجد', 'None yet.': 'لا يوجد بعد.', 'None saved.': 'لا يوجد شيء محفوظ.', 'Nothing here.': 'لا يوجد شيء هنا.',
  'All': 'الكل', 'More': 'أكثر', 'Less': 'أقل', 'Yes': 'نعم', 'No': 'لا', 'or': 'أو', 'and': 'و', 'Total': 'الإجمالي', 'Subtotal': 'المجموع الفرعي',
  'Date': 'التاريخ', 'From': 'من', 'To': 'إلى', 'When': 'متى', 'Where': 'أين', 'Who': 'من', 'By': 'بواسطة', 'For': 'لـ', 'Since': 'منذ',
  'Any date': 'أي تاريخ', 'Today': 'اليوم', 'Tomorrow': 'غدًا', 'This month': 'هذا الشهر', 'Last month': 'الشهر الماضي',
  'Last {n} days': 'آخر {n} يوم', 'next {n} days': 'الأيام {n} القادمة', 'in {n} days': 'خلال {n} يوم', '{n} days ago': 'منذ {n} يوم',
  'today {n}/{n}/{n}': 'اليوم {n}/{n}/{n}', 'Date {n}/{n}/{n}': 'التاريخ {n}/{n}/{n}',
  'Sunday': 'الأحد', 'Monday': 'الاثنين', 'Tuesday': 'الثلاثاء', 'Wednesday': 'الأربعاء', 'Thursday': 'الخميس', 'Friday': 'الجمعة', 'Saturday': 'السبت',
  'January {n}': 'يناير {n}', 'February {n}': 'فبراير {n}', 'March {n}': 'مارس {n}', 'April {n}': 'أبريل {n}', 'May {n}': 'مايو {n}', 'June {n}': 'يونيو {n}',
  'July {n}': 'يوليو {n}', 'August {n}': 'أغسطس {n}', 'September {n}': 'سبتمبر {n}', 'October {n}': 'أكتوبر {n}', 'November {n}': 'نوفمبر {n}', 'December {n}': 'ديسمبر {n}',
  'Days': 'أيام', 'Weeks': 'أسابيع', 'Months': 'أشهر', 'Month': 'الشهر', 'Period': 'الفترة',
  'Name': 'الاسم', 'Phone': 'الجوال', 'Email': 'البريد الإلكتروني', 'Address': 'العنوان', 'Role': 'الدور', 'User': 'المستخدم', 'Login': 'الدخول',
  'Login username': 'اسم المستخدم للدخول', 'Type': 'النوع', 'Kind': 'النوع', 'Status': 'الحالة', 'Action': 'الإجراء', 'Reason': 'السبب',
  'Code': 'الرمز', 'Item': 'الصنف', 'Items': 'الأصناف', 'items': 'أصناف', 'Category': 'الفئة', 'Unit': 'الوحدة', 'unit': 'وحدة', 'units': 'وحدات',
  'Qty': 'الكمية', 'Quantity': 'الكمية', 'Lines': 'البنود', 'lines': 'بنود', 'Value': 'القيمة', 'Amount': 'المبلغ', 'Cost': 'التكلفة',
  'Balance': 'الرصيد', 'Direction': 'الاتجاه', 'In': 'وارد', 'Out': 'صادر', 'Stock': 'المخزون', 'Source': 'المصدر', 'Reference': 'المرجع',
  'Active': 'نشط', 'Inactive': 'غير نشط', 'Activate': 'تفعيل', 'Deactivate': 'إيقاف', 'Open': 'مفتوح', 'open': 'مفتوح', 'Closed': 'مغلق',
  'New': 'جديد', 'Done': 'منجز', 'Pending': 'قيد الانتظار', 'Overdue': 'متأخر', 'overdue': 'متأخر', 'Overdue.': 'متأخر.',
  'Code or name': 'الرمز أو الاسم', 'Search code or name…': 'ابحث بالرمز أو الاسم…', 'Type code or name…': 'اكتب الرمز أو الاسم…',
  'Number or words': 'رقم أو كلمات', 'Contains': 'يحتوي على', 'Excel': 'إكسل', 'Print / PDF': 'طباعة / PDF', 'Print all': 'طباعة الكل', 'Print sheet': 'طباعة الورقة',
  'Whole numbers only': 'أرقام صحيحة فقط', 'optional': 'اختياري', '(optional)': '(اختياري)', 'If you have it': 'إن وُجد', 'not set': 'غير محدد',
  'missing': 'ناقص', 'Nothing changed': 'لم يتغير شيء', 'Nothing to save': 'لا يوجد ما يُحفظ', 'Changes saved': 'تم حفظ التغييرات',
  'Save changes': 'حفظ التغييرات', 'Save changes?': 'حفظ التغييرات؟', 'Escape': 'خروج',
  'Showing the latest {n}': 'عرض أحدث {n}', 'narrow the filter.': 'ضيّق التصفية.', 'Newest first': 'الأحدث أولًا',

  // ── roles & places ──
  'Branch': 'الفرع', 'Branches': 'الفروع', 'Warehouse': 'المستودع', 'Factory': 'المصنع', 'Central Warehouse': 'المستودع المركزي',
  'Warehouse Manager': 'مدير المستودع', 'Factory Manager': 'مدير المصنع', 'Accountant': 'المحاسب', 'Accounts': 'الحسابات', 'accounts': 'الحسابات',
  'CFO': 'المدير المالي', 'Driver': 'السائق', 'Drivers': 'السائقون', 'Maintenance Supervisor': 'مشرف الصيانة', 'Technician': 'الفني',
  'Technicians': 'الفنيون', 'Maintenance': 'الصيانة', 'Company': 'الشركة', 'Company / head office': 'الشركة / المكتب الرئيسي',
  'Warehouse + Factory': 'المستودع + المصنع', 'Warehouse only': 'المستودع فقط', 'Factory only': 'المصنع فقط', 'Internal': 'داخلي',
  'Internal — not orderable': 'داخلي — لا يمكن طلبه', 'not orderable': 'لا يمكن طلبه', 'Branch · {n}': 'الفرع · {n}',
  'Driver {n}': 'السائق {n}', 'Technician {n}': 'الفني {n}', 'Van {n}': 'فان {n}',
  'Warehouse Manager Manager': 'مدير المستودع', 'Warehouse Manager · {n}/{n}/{n}, {n}:{n}': 'مدير المستودع · {n}/{n}/{n}، {n}:{n}',
  'by Warehouse Manager': 'بواسطة مدير المستودع', 'by Factory Manager': 'بواسطة مدير المصنع', 'From Warehouse Manager': 'من مدير المستودع',
  'received by Warehouse Manager': 'استلمه مدير المستودع',

  // ── navigation ──
  'Daily Order': 'الطلب اليومي', 'Daily Orders': 'الطلبات اليومية', 'Receiving': 'الاستلام', 'My Orders': 'طلباتي',
  'Drivers & Picking': 'السائقون والتجهيز', 'Supplier Receiving': 'استلام الموردين', 'Inventory': 'المخزون', 'Stock Count': 'جرد المخزون',
  'Accepted Report': 'تقرير المقبول', 'Accepted Quantities': 'الكميات المقبولة', 'Supplier Invoices': 'فواتير الموردين',
  'Payment Requests': 'طلبات الدفع', 'Payment Request': 'طلب دفع', 'All Branches': 'كل الفروع', 'Item Costs': 'تكاليف الأصناف',
  'Stock Value': 'قيمة المخزون', 'Factory Yield': 'إنتاجية المصنع', 'Month-End': 'إقفال الشهر', 'Maintenance Bills': 'فواتير الصيانة',
  'Maintenance Costs': 'تكاليف الصيانة', 'Change Log': 'سجل التغييرات', 'Change log': 'سجل التغييرات', 'Company & Suppliers': 'الشركة والموردون',
  'My Tasks': 'مهامي', 'Jobs': 'الأعمال', 'Schedules': 'الجداول', 'Licenses & Documents': 'التراخيص والوثائق',
  'Vehicles & Equipment': 'المركبات والمعدات', 'Costs': 'التكاليف', 'My Jobs': 'أعمالي', 'Purchases': 'المشتريات', 'Production': 'الإنتاج',

  // ── order statuses ──
  'Draft': 'مسودة', 'Submitted': 'مُرسل', 'Accepted': 'مقبول', 'Assigned': 'مُسند', 'Dispatched': 'مُرسل للتوصيل', 'Received': 'مُستلم',
  'Rejected': 'مرفوض', 'Not started': 'لم يبدأ', 'Delivered': 'تم التوصيل', 'Loaded': 'تم التحميل', 'Requested': 'المطلوب',
  'Received · {n} difference': 'مُستلم · فرق واحد', 'Received · {n} differences': 'مُستلم · {n} فروقات',
  '{n} difference': '{n} فرق', '{n} differences': '{n} فروقات',
  'Draft — not sent yet': 'مسودة — لم تُرسل بعد', 'not sent yet': 'لم تُرسل بعد', 'Loaded — on the way': 'تم التحميل — في الطريق',
  'On the way': 'في الطريق', 'on the way': 'في الطريق', 'Delivered (driver)': 'تم التوصيل (السائق)', 'Unassigned': 'غير مُسند',

  // ── branch ordering ──
  'New order': 'طلب جديد', 'Start new order': 'بدء طلب جديد', '+ Start new order': '+ بدء طلب جديد', 'Order from?': 'الطلب من؟',
  'Order from Warehouse': 'الطلب من المستودع', 'Order from Factory': 'الطلب من المصنع', 'New order — Warehouse': 'طلب جديد — المستودع',
  'New order — Factory': 'طلب جديد — المصنع', 'Frozen, dry, drinks, packaging, cleaning': 'مجمدات، جافة، مشروبات، تغليف، تنظيف',
  'Chicken, meat, sauces, vegetables': 'دجاج، لحوم، صوصات، خضار', 'Save draft': 'حفظ كمسودة', 'Submit order': 'إرسال الطلب',
  'Draft saved': 'تم حفظ المسودة', 'Draft saved — not sent yet': 'تم حفظ المسودة — لم تُرسل بعد', 'Order date': 'تاريخ الطلب',
  'Edit order': 'تعديل الطلب', 'Continue editing': 'متابعة التعديل', 'Only items I entered': 'الأصناف التي أدخلتها فقط',
  'Save changes to this order?': 'حفظ التغييرات على هذا الطلب؟', 'No open orders.': 'لا توجد طلبات مفتوحة.',
  'orders you can still change': 'طلبات لا يزال بإمكانك تعديلها', 'No new order possible right now': 'لا يمكن إنشاء طلب جديد الآن',
  'You can have one open order per source at a time.': 'يمكنك أن يكون لديك طلب مفتوح واحد لكل مصدر في نفس الوقت.',
  'Once the warehouse or factory accepts an order it moves to': 'عندما يقبل المستودع أو المصنع الطلب ينتقل إلى',
  'and can no longer be changed.': 'ولا يمكن تعديله بعد ذلك.',
  'Sent — waiting for approval. You can still change it.': 'تم الإرسال — بانتظار الموافقة. لا يزال بإمكانك تعديله.',
  'waiting for approval. You can still change it.': 'بانتظار الموافقة. لا يزال بإمكانك تعديله.', 'Sent': 'تم الإرسال',
  "Today's warehouse order": 'طلب المستودع اليوم', "Today's factory order": 'طلب المصنع اليوم', 'Last accepted order': 'آخر طلب مقبول',
  'Add at least one item with a quantity': 'أضف صنفًا واحدًا على الأقل بكمية', 'Enter a whole number for every item': 'أدخل رقمًا صحيحًا لكل صنف',
  'Fix invalid quantities (whole numbers only)': 'صحّح الكميات غير الصحيحة (أرقام صحيحة فقط)',
  'Orders can be placed for today or up to {n} days ahead': 'يمكن الطلب لليوم أو حتى {n} أيام مقدمًا',
  'Every date in the next {n} days already has an order from this source.': 'كل تاريخ خلال الأيام {n} القادمة لديه طلب من هذا المصدر.',
  'choose another date': 'اختر تاريخًا آخر', 'edit that one instead': 'عدّل ذلك الطلب بدلًا من ذلك', 'Not submitted for {n}/{n}/{n}': 'لم يُرسل ليوم {n}/{n}/{n}',
  'Order': 'الطلب', 'Orders': 'الطلبات', 'Order #{n}': 'الطلب رقم {n}', 'Order not found': 'الطلب غير موجود', 'No orders.': 'لا توجد طلبات.',
  'No orders yet.': 'لا توجد طلبات بعد.', 'No orders match these filters.': 'لا توجد طلبات مطابقة لهذه التصفية.', '{n} orders': '{n} طلبات',
  'Click to see requested / accepted / received': 'اضغط لرؤية المطلوب / المقبول / المستلم', 'Requested, accepted and received quantities': 'الكميات المطلوبة والمقبولة والمستلمة',

  // ── receiving (branch) ──
  'Confirm receiving': 'تأكيد الاستلام', 'Confirm receiving?': 'تأكيد الاستلام؟', 'Receiving confirmed': 'تم تأكيد الاستلام',
  'Confirm what actually arrived': 'أكّد ما وصل فعليًا', 'Nothing to receive right now.': 'لا يوجد ما يُستلم الآن.',
  "Received quantities are pre-filled with what the warehouse sent. Change only what's different.": 'الكميات المستلمة معبأة مسبقًا بما أرسله المستودع. غيّر فقط ما يختلف.',
  'These differences will be reported to the warehouse': 'سيتم إبلاغ المستودع بهذه الفروقات', 'Receiving note': 'ملاحظة الاستلام',
  'Enter a received quantity for every item': 'أدخل الكمية المستلمة لكل صنف', 'All items received as sent.': 'استُلمت كل الأصناف كما أُرسلت.',
  'Received with differences': 'مُستلم مع فروقات', 'Receiving differences': 'فروقات الاستلام', 'receiving difference': 'فرق استلام',
  'receiving differences': 'فروقات استلام', '{n} receiving difference': 'فرق استلام واحد', '{n} receiving differences': '{n} فروقات استلام',
  'reported to the warehouse.': 'تم إبلاغ المستودع.', 'Branch note': 'ملاحظة الفرع', 'Branch received': 'استلم الفرع',
  'the branch received a different quantity than was sent. Accepted quantities and stock are unchanged.': 'استلم الفرع كمية مختلفة عمّا أُرسل. الكميات المقبولة والمخزون لم تتغير.',
  'Difference': 'الفرق', 'Diff': 'الفرق', 'Waiting for branch receiving': 'بانتظار استلام الفرع', 'The branch will count and confirm the quantities.': 'سيعدّ الفرع الكميات ويؤكدها.',

  // ── manager: orders ──
  'Review orders': 'مراجعة الطلبات', 'Review, adjust and accept branch orders': 'راجع طلبات الفروع وعدّلها واقبلها', 'Reject order': 'رفض الطلب',
  'Reject': 'رفض', 'Approve': 'موافقة', 'Accepting': 'جارٍ القبول', 'Order accepted': 'تم قبول الطلب', 'Order accepted — stock updated': 'تم قبول الطلب — تم تحديث المخزون',
  'Order rejected': 'تم رفض الطلب', 'Adjust accepted quantities': 'تعديل الكميات المقبولة', 'Set all to requested': 'اجعل الكل مثل المطلوب',
  'Accepted quantities are deducted from stock when you accept.': 'تُخصم الكميات المقبولة من المخزون عند القبول.',
  'units will be deducted from warehouse stock and the order will be ready for picking.': 'وحدة ستُخصم من مخزون المستودع وسيكون الطلب جاهزًا للتجهيز.',
  'No stock will move. The branch will see the reason.': 'لن يتحرك المخزون. سيرى الفرع السبب.', 'A reason is required to reject an order': 'السبب مطلوب لرفض الطلب',
  'All accepted quantities are zero': 'كل الكميات المقبولة صفر', 'reject the order instead': 'ارفض الطلب بدلًا من ذلك',
  'Changes post only the difference to stock. Locked after dispatch.': 'التغييرات تسجّل الفرق فقط في المخزون. يُقفل بعد الإرسال.',
  'Stock will be corrected by the difference for each changed line.': 'سيُصحَّح المخزون بالفرق لكل بند تم تغييره.',
  'Changes saved — stock corrected': 'تم حفظ التغييرات — تم تصحيح المخزون', 'stock corrected': 'تم تصحيح المخزون',
  'The branch changed this order while you were reviewing it': 'غيّر الفرع هذا الطلب أثناء مراجعتك له', 'reload the page': 'أعد تحميل الصفحة',
  'Only submitted orders can be rejected': 'يمكن رفض الطلبات المرسلة فقط', 'Requests exceed stock': 'الطلبات تتجاوز المخزون',
  '{n} line will take stock below zero': 'بند واحد سيجعل المخزون أقل من صفر', '{n} lines will take stock below zero': '{n} بنود ستجعل المخزون أقل من صفر',
  "Don't send this item": 'لا ترسل هذا الصنف', 'Available': 'المتوفر', 'Stock after': 'المخزون بعد', 'Accepted quantity': 'الكمية المقبولة',
  'Accepted today': 'المقبول اليوم', 'Accepted {n}': 'مقبول {n}', 'Received {n}': 'مستلم {n}', 'All accepted': 'كلها مقبولة',
  "Today's submitted orders": 'طلبات اليوم المرسلة', 'Branches not ordered today': 'فروع لم تطلب اليوم', 'Waiting for dispatch': 'بانتظار الإرسال',
  'Need a driver': 'تحتاج سائقًا', 'Orders with receiving differences': 'طلبات بها فروقات استلام', 'Orders with differences': 'طلبات بها فروقات',
  'Stock alerts': 'تنبيهات المخزون', 'Items to reorder': 'أصناف لإعادة الطلب', '{n} item(s) to reorder': '{n} صنف لإعادة الطلب',
  'Reorder now': 'أعد الطلب الآن', 'Reorder': 'إعادة طلب', 'Waiting requests': 'طلبات بالانتظار', 'All clear': 'لا يوجد ما يقلق',
  'No alerts. Set a reorder level on items in Inventory to be warned before they run out.': 'لا توجد تنبيهات. حدد حد إعادة الطلب للأصناف في المخزون لتنبيهك قبل نفادها.',
  'Order desk': 'مكتب الطلبات', 'All statuses': 'كل الحالات', 'All branches': 'كل الفروع', 'All drivers': 'كل السائقين', 'All categories': 'كل الفئات',

  // ── picking & drivers ──
  'Accepted orders for {n}/{n}/{n}': 'الطلبات المقبولة ليوم {n}/{n}/{n}', 'Driver → Branch → Items': 'السائق ← الفرع ← الأصناف',
  'Apply default routes': 'تطبيق المسارات الافتراضية', 'Pick a driver for each branch, or apply default routes': 'اختر سائقًا لكل فرع، أو طبّق المسارات الافتراضية',
  'No accepted orders for this date yet. Accept orders in Daily Orders first.': 'لا توجد طلبات مقبولة لهذا التاريخ بعد. اقبل الطلبات من الطلبات اليومية أولًا.',
  'Dispatch': 'إرسال', 'Nothing to dispatch': 'لا يوجد ما يُرسل', 'Only orders assigned to a driver can be dispatched': 'يمكن إرسال الطلبات المسندة لسائق فقط',
  'Default driver': 'السائق الافتراضي', 'Default route saved': 'تم حفظ المسار الافتراضي', 'Stop': 'التوقف', 'Stop #': 'رقم التوقف', 'Stops': 'التوقفات',
  'stop {n}': 'التوقف {n}', 'Picked by: ____________ Driver signature: ____________': 'جهّزه: ____________ توقيع السائق: ____________',
  'Add driver': 'إضافة سائق', 'Driver added': 'تمت إضافة السائق', 'New driver name': 'اسم السائق الجديد', 'Driver details': 'بيانات السائق',
  'Create login': 'إنشاء دخول', 'First password (min {n})': 'كلمة المرور الأولى (الحد الأدنى {n})', 'Email + password create his login': 'اسم المستخدم وكلمة المرور ينشئان دخوله',
  'Driver name is required': 'اسم السائق مطلوب', 'A driver with that name already exists': 'يوجد سائق بهذا الاسم',
  'Driver not found': 'السائق غير موجود', 'Unknown driver': 'سائق غير معروف', 'Driver login required': 'يلزم دخول السائق',
  'Driver tracking is managed by the warehouse manager': 'متابعة السائقين يديرها مدير المستودع',
  'Deliveries, receiving differences and tasks per driver': 'التوصيلات وفروقات الاستلام والمهام لكل سائق', 'Deliveries': 'التوصيلات',
  'Stops delivered': 'التوقفات المُوصلة', 'Units received': 'الوحدات المستلمة', 'Units short': 'الوحدات الناقصة', 'Units short (sent − received)': 'الوحدات الناقصة (المرسل − المستلم)',
  'Tasks': 'المهام', 'Task': 'المهمة', 'Tasks done': 'المهام المنجزة', 'Tasks overdue': 'المهام المتأخرة', 'Avg task time': 'متوسط وقت المهمة',
  'Avg time to finish a task': 'متوسط وقت إنجاز المهمة', 'Give a task': 'إعطاء مهمة', 'Assign task': 'إسناد مهمة', 'View tasks': 'عرض المهام',
  'Task created': 'تم إنشاء المهمة', 'Task cancelled': 'تم إلغاء المهمة', 'Task done': 'تم إنجاز المهمة', 'Cancel task': 'إلغاء المهمة',
  'Cancel this task?': 'إلغاء هذه المهمة؟', 'Task title is required': 'عنوان المهمة مطلوب', 'Task not found': 'المهمة غير موجودة', 'No tasks yet.': 'لا توجد مهام بعد.',
  'Only open tasks can be cancelled': 'يمكن إلغاء المهام المفتوحة فقط', 'Only the warehouse manager can assign driver tasks': 'مدير المستودع فقط يمكنه إسناد مهام السائقين',
  'Only the warehouse manager can cancel driver tasks': 'مدير المستودع فقط يمكنه إلغاء مهام السائقين', 'Given': 'أُعطيت', 'Due': 'الاستحقاق', 'Due date': 'تاريخ الاستحقاق',
  'Due {n}/{n}/{n}': 'مستحق {n}/{n}/{n}', 'No due date': 'بدون تاريخ استحقاق', 'Overdue · {n}/{n}/{n}': 'متأخر · {n}/{n}/{n}',
  'No deliveries in this period.': 'لا توجد توصيلات في هذه الفترة.', 'No branches assigned.': 'لا توجد فروع مسندة.',
  'For': 'لـ', 'For: {n}': 'لـ: {n}',

  // ── driver screens ──
  "Today's route": 'مسار اليوم', 'Pick up': 'الاستلام', 'Load list': 'قائمة التحميل', 'total per item': 'الإجمالي لكل صنف', 'To load': 'للتحميل',
  'Load at the factory': 'التحميل من المصنع', 'Load at the warehouse': 'التحميل من المستودع', '✓ Loaded': '✓ تم التحميل', 'Yes, loaded': 'نعم، تم التحميل',
  'Everything loaded?': 'هل تم تحميل كل شيء؟', 'Yes, delivered': 'نعم، تم التوصيل', 'Already marked delivered': 'تم تسجيله كمُوصل مسبقًا',
  'Load it at the pickup first.': 'حمّله من نقطة الاستلام أولًا.', 'Load this order at the pickup first': 'حمّل هذا الطلب من نقطة الاستلام أولًا',
  'Nothing to load here': 'لا يوجد ما يُحمّل هنا', 'it may already be loaded or reassigned': 'قد يكون حُمّل مسبقًا أو أُعيد إسناده',
  'Nothing left to deliver. 👍': 'لا يوجد ما يُوصل. 👍', 'No open tasks. 👍': 'لا توجد مهام مفتوحة. 👍', 'You have {n} open tasks': 'لديك {n} مهام مفتوحة',
  'You have {n} open task': 'لديك مهمة مفتوحة واحدة', 'Mark done': 'تم الإنجاز', '✓ Mark done': '✓ تم الإنجاز', 'Delivered today': 'وُصّل اليوم',
  'Stop not found': 'التوقف غير موجود', 'Driver note': 'ملاحظة السائق', '{n} · Pick up': '{n} · الاستلام', '{n} · Deliveries': '{n} · التوصيلات',

  // ── supplier receiving, purchases ──
  'Record goods received': 'تسجيل البضائع المستلمة', 'stock increases on confirm': 'يزيد المخزون عند التأكيد',
  'Record raw chicken and other goods bought': 'تسجيل الدجاج الخام والبضائع المشتراة', 'Supplier': 'المورد', 'Suppliers': 'الموردون',
  'Date received': 'تاريخ الاستلام', 'Supplier invoice no.': 'رقم فاتورة المورد', 'Delivery note number, remarks': 'رقم سند التسليم، ملاحظات',
  '+ Add line': '+ إضافة بند', 'Confirm receipt': 'تأكيد الاستلام', 'Receipt recorded': 'تم تسجيل الاستلام', 'Receipt recorded — stock increased': 'تم تسجيل الاستلام — زاد المخزون',
  'stock increased': 'زاد المخزون', 'Recent receipts': 'الاستلامات الأخيرة', 'Receipt #': 'رقم الاستلام', 'Receipt #{n}': 'الاستلام رقم {n}',
  'No receipts yet.': 'لا توجد استلامات بعد.', 'No receipts in this period.': 'لا توجد استلامات في هذه الفترة.', 'Receipt not found': 'الاستلام غير موجود',
  'Unit price': 'سعر الوحدة', 'Unit price SAR': 'سعر الوحدة (ريال)', 'e.g. ABC Food': 'مثال: ABC Food', 'Quantity received': 'الكمية المستلمة',
  'Qty received': 'الكمية المستلمة', 'Unknown item': 'صنف غير معروف', 'Unknown item — pick from the list': 'صنف غير معروف — اختر من القائمة',
  'pick from the list': 'اختر من القائمة', 'The same item is listed twice': 'الصنف نفسه مكرر', 'combine it into one line': 'اجمعه في بند واحد',
  'Complete or remove incomplete lines': 'أكمل البنود الناقصة أو احذفها', 'Enter at least one quantity': 'أدخل كمية واحدة على الأقل',
  'Unknown or inactive item': 'صنف غير معروف أو غير نشط', 'Use numbers like {n}': 'استخدم أرقامًا مثل {n}', 'Use numbers like {n} for prices': 'استخدم أرقامًا مثل {n} للأسعار',
  'Record the supplier receipt or a stock count later to correct it.': 'سجّل استلام المورد أو جردًا لاحقًا لتصحيحه.',
  'Goods received from suppliers': 'البضائع المستلمة من الموردين', 'Receive goods': 'استلام بضائع', 'Receive': 'استلام',
  'No suppliers yet': 'لا يوجد موردون بعد', 'they are added when goods are received.': 'يُضافون عند استلام البضائع.',

  // ── inventory ──
  'Current stock': 'المخزون الحالي', 'Calculated from transactions': 'محسوب من الحركات', 'click an item to see why. Set “Reorder at” to be alerted before an item runs out.': 'اضغط على صنف لمعرفة السبب. حدد “إعادة الطلب عند” للتنبيه قبل نفاد الصنف.',
  'Reorder at': 'إعادة الطلب عند', 'Reorder level': 'حد إعادة الطلب', 'Only items to reorder': 'الأصناف التي تحتاج إعادة طلب فقط', 'Include zero stock': 'تضمين المخزون الصفري',
  'Out of stock': 'نفد المخزون', 'Last movement': 'آخر حركة', 'Back to inventory': 'العودة للمخزون', 'Stock ledger': 'دفتر المخزون',
  'Transactions': 'الحركات', 'No movements yet.': 'لا توجد حركات بعد.', 'No items match.': 'لا توجد أصناف مطابقة.', 'No stock.': 'لا يوجد مخزون.',
  'Save unit': 'حفظ الوحدة', 'Unit saved': 'تم حفظ الوحدة', 'Unit is required (max {n} characters)': 'الوحدة مطلوبة (بحد أقصى {n} حرفًا)',
  'Reorder alert removed': 'تمت إزالة تنبيه إعادة الطلب', 'Reorder level must be a whole number': 'حد إعادة الطلب يجب أن يكون رقمًا صحيحًا',
  'Set reorder levels': 'تحديد حدود إعادة الطلب', 'no alert': 'بدون تنبيه', 'Item not found': 'الصنف غير موجود',
  'Supplier receipt': 'استلام مورد', 'Branch order accepted': 'قبول طلب فرع', 'Accepted qty revised': 'تعديل الكمية المقبولة',
  'Stock count adjustment': 'تسوية جرد', 'Production — used': 'الإنتاج — مستخدم', 'Production — produced': 'الإنتاج — منتَج', 'Opening balance': 'رصيد افتتاحي',

  // ── stock count ──
  'Enter physical counts': 'أدخل الجرد الفعلي', 'adjustments are posted only when you confirm': 'تُسجّل التسويات فقط عند التأكيد',
  'Count date': 'تاريخ الجرد', 'System': 'النظام', 'Physical': 'الفعلي', 'Variance': 'الفرق', 'Confirm count': 'تأكيد الجرد', 'Confirm stock count?': 'تأكيد الجرد؟',
  'Enter a reason for this count': 'أدخل سببًا لهذا الجرد', 'e.g. Monthly count': 'مثال: الجرد الشهري', 'Only counted': 'المعدودة فقط',
  'Recent counts': 'الجرد الأخير', 'No counts yet.': 'لا يوجد جرد بعد.', 'Count #{n}': 'الجرد رقم {n}', 'counted': 'معدود', 'with variance': 'بها فرق',
  'All counted items match the system.': 'كل الأصناف المعدودة مطابقة للنظام.', 'System quantities are re-checked at confirmation.': 'يُعاد التحقق من كميات النظام عند التأكيد.',
  'Enter at least one physical count': 'أدخل جردًا فعليًا واحدًا على الأقل', 'A reason is required for the stock count': 'السبب مطلوب للجرد',
  'Morning count': 'جرد الصباح', 'Stock count': 'جرد المخزون',

  // ── production ──
  'Record raw chicken used and the cuts produced': 'سجّل الدجاج الخام المستخدم والقطع المنتجة', 'stock updates on confirm': 'يُحدّث المخزون عند التأكيد',
  'Production date': 'تاريخ الإنتاج', 'Used': 'مستخدم', 'used': 'مستخدم', 'Produced': 'منتَج', 'produced': 'منتَج', '+ Add item used': '+ إضافة صنف مستخدم',
  '+ Add item produced': '+ إضافة صنف منتَج', 'Confirm production': 'تأكيد الإنتاج', 'Confirm production?': 'تأكيد الإنتاج؟',
  'Production recorded': 'تم تسجيل الإنتاج', 'Production recorded — stock updated': 'تم تسجيل الإنتاج — تم تحديث المخزون', 'stock updated': 'تم تحديث المخزون',
  'Recent production': 'الإنتاج الأخير', 'No production recorded yet.': 'لم يُسجّل إنتاج بعد.', 'No production.': 'لا يوجد إنتاج.',
  'Enter at least one produced item': 'أدخل صنفًا منتَجًا واحدًا على الأقل', 'No raw material entered as used': 'لم تُدخل مواد خام مستخدمة',
  'only the produced items will be added.': 'ستُضاف الأصناف المنتجة فقط.', 'e.g. Morning cut': 'مثال: تقطيع الصباح', 'Morning cut': 'تقطيع الصباح',
  'stock goes down)': 'ينخفض المخزون)', 'stock goes up)': 'يرتفع المخزون)', '(stock goes down)': '(ينخفض المخزون)', '(stock goes up)': '(يرتفع المخزون)',
  'Batch': 'الدفعة', 'Batches': 'الدفعات', 'batch {n}': 'الدفعة {n}', 'No batches.': 'لا توجد دفعات.',

  // ── report ──
  'Quantities accepted and issued to a branch, by order date': 'الكميات المقبولة والمصروفة للفرع حسب تاريخ الطلب',
  'Select a branch and date range, then search.': 'اختر فرعًا ونطاق تاريخ ثم ابحث.', 'Total accepted': 'إجمالي المقبول',
  'No accepted quantities in this period.': 'لا توجد كميات مقبولة في هذه الفترة.', 'Orders in this period': 'الطلبات في هذه الفترة',
  'Accepted by item': 'المقبول حسب الصنف', '"From" date must be on or before "To" date': 'تاريخ "من" يجب أن يكون قبل أو يساوي تاريخ "إلى"',
  'Branch not found': 'الفرع غير موجود', 'Unknown source': 'مصدر غير معروف', 'WH qty': 'كمية المستودع', 'Factory qty': 'كمية المصنع',
  'WH value': 'قيمة المستودع', 'Factory value': 'قيمة المصنع', 'WH orders': 'طلبات المستودع', 'Factory orders': 'طلبات المصنع',
  '{n} items': '{n} أصناف', '{n} units': '{n} وحدة', '{n} units accepted': '{n} وحدة مقبولة', '{n} branches': '{n} فروع', 'across {n} items': 'عبر {n} أصناف',

  // ── account / password ──
  'Change password': 'تغيير كلمة المرور', 'Current password': 'كلمة المرور الحالية', 'New password (min {n} characters)': 'كلمة المرور الجديدة (الحد الأدنى {n} أحرف)',
  'Update password': 'تحديث كلمة المرور', 'Password updated': 'تم تحديث كلمة المرور', 'Current password is wrong': 'كلمة المرور الحالية غير صحيحة',
  'New password must be at least {n} characters': 'كلمة المرور الجديدة يجب ألا تقل عن {n} أحرف', 'Password must be at least {n} characters': 'كلمة المرور يجب ألا تقل عن {n} أحرف',
  'min {n} characters': 'الحد الأدنى {n} أحرف', 'Username is required': 'اسم المستخدم مطلوب', 'That username is already used': 'اسم المستخدم مستخدم مسبقًا',

  // ── finance ──
  'Accounts only': 'للحسابات فقط', 'Accounts access only': 'صلاحية الحسابات فقط', 'Only the accountant can do this': 'المحاسب فقط يمكنه ذلك',
  'Only the CFO can do this': 'المدير المالي فقط يمكنه ذلك', 'Needs attention': 'يحتاج انتباه', 'Nothing needs attention.': 'لا يوجد ما يحتاج انتباه.',
  'Invoices': 'الفواتير', 'Invoice': 'الفاتورة', 'Invoice no.': 'رقم الفاتورة', 'Supplier invoice': 'فاتورة المورد', 'Invoices not yet requested': 'فواتير لم تُطلب بعد',
  'add the invoice number and prices, then check them against the invoice': 'أضف رقم الفاتورة والأسعار ثم طابقها مع الفاتورة',
  'Needs details': 'تحتاج بيانات', 'Needs checking': 'تحتاج تدقيق', 'Needs invoice no.': 'تحتاج رقم فاتورة', 'To check': 'للتدقيق', 'to check': 'للتدقيق',
  'Checked': 'مُدققة', 'In payment request': 'في طلب دفع', 'Paid': 'مدفوعة', 'paid': 'مدفوعة', 'Products received': 'المنتجات المستلمة',
  'Mark as checked': 'تحديد كمُدققة', 'Mark invoice as checked': 'تحديد الفاتورة كمُدققة', 'Remove check': 'إزالة التدقيق', 'Check removed': 'تمت إزالة التدقيق',
  'Invoice checked': 'تم تدقيق الفاتورة', 'Invoice matched': 'تمت مطابقة الفاتورة', 'Matches supplier invoice': 'مطابقة لفاتورة المورد',
  'Checked — ready for a payment request': 'مُدققة — جاهزة لطلب دفع', 'ready for a payment request': 'جاهزة لطلب دفع',
  'Checked. Remove the check to edit.': 'مُدققة. أزل التدقيق للتعديل.', 'Un-check this invoice before changing it': 'أزل تدقيق الفاتورة قبل تعديلها',
  'Confirm the supplier invoice matches the quantities received and the prices entered.': 'تأكد أن فاتورة المورد تطابق الكميات المستلمة والأسعار المدخلة.',
  'Enter the invoice number and every unit price, save, then mark as checked.': 'أدخل رقم الفاتورة وكل أسعار الوحدات، احفظ، ثم حددها كمُدققة.',
  'Enter the supplier invoice number first': 'أدخل رقم فاتورة المورد أولًا', 'Enter a unit price for every line first': 'أدخل سعر الوحدة لكل بند أولًا',
  'Unpriced lines': 'بنود بدون سعر', '{n} line(s) unpriced': '{n} بند بدون سعر', '{n} not fully priced': '{n} غير مسعّرة بالكامل',
  '{n} invoice(s) not checked': '{n} فاتورة غير مُدققة', 'Item is not on this receipt': 'الصنف ليس في هذا الاستلام', 'Totals by supplier and month': 'الإجماليات حسب المورد والشهر',
  'By supplier': 'حسب المورد', 'By item': 'حسب الصنف', 'Differs from the cost price by more than {n}%': 'يختلف عن سعر التكلفة بأكثر من {n}%',
  'More than {n}% from cost price': 'أكثر من {n}% عن سعر التكلفة',
  'New payment request': 'طلب دفع جديد', 'New Payment Request': 'طلب دفع جديد', 'Payment request': 'طلب دفع', 'Payment requests': 'طلبات الدفع',
  'Combine checked supplier invoices and send them to the CFO for payment': 'اجمع فواتير الموردين المُدققة وأرسلها للمدير المالي للدفع',
  'Pick a supplier, tick the checked invoices to pay together, and send to the CFO': 'اختر موردًا، وحدد الفواتير المُدققة لدفعها معًا، وأرسلها للمدير المالي',
  'Select a supplier to see their invoices.': 'اختر موردًا لرؤية فواتيره.', 'Select supplier ▾': 'اختر المورد ▾', 'Select all ready': 'تحديد كل الجاهز',
  'Select at least one invoice': 'اختر فاتورة واحدة على الأقل', 'Send to CFO': 'إرسال للمدير المالي', 'Note to CFO': 'ملاحظة للمدير المالي',
  'Only checked invoices can be requested. Open an invoice to add its number and prices.': 'يمكن طلب الفواتير المُدققة فقط. افتح الفاتورة لإضافة رقمها وأسعارها.',
  'No open goods invoices for this supplier.': 'لا توجد فواتير بضائع مفتوحة لهذا المورد.', 'No payment requests.': 'لا توجد طلبات دفع.',
  'All requests': 'كل الطلبات', 'Waiting for CFO': 'بانتظار المدير المالي', 'Waiting for the CFO.': 'بانتظار المدير المالي.', 'Approved': 'موافق عليه',
  'Approved — to pay': 'موافق عليه — للدفع', 'to pay': 'للدفع', 'Returned': 'مُعاد', 'Returned to accounts': 'أُعيد للحسابات', 'Cancelled': 'ملغى',
  'Cancel request': 'إلغاء الطلب', 'Request cancelled': 'تم إلغاء الطلب', 'Return to accounts': 'إعادة للحسابات', 'Mark as paid': 'تحديد كمدفوع',
  'Marked as paid': 'تم التحديد كمدفوع', 'Payment approved': 'تمت الموافقة على الدفع', 'Payment paid': 'تم الدفع', 'Payment requested': 'تم طلب الدفع',
  'Approved. After the bank transfer, record the payment reference.': 'تمت الموافقة. بعد التحويل البنكي سجّل مرجع الدفع.',
  'Review the invoices below, then approve or return.': 'راجع الفواتير أدناه ثم وافق أو أعد.', 'The invoices become free to request again.': 'تصبح الفواتير متاحة للطلب مرة أخرى.',
  'Waiting for your approval': 'بانتظار موافقتك', 'Waiting for approval': 'بانتظار الموافقة', 'Requests waiting for CFO': 'طلبات بانتظار المدير المالي',
  'Review payment requests': 'مراجعة طلبات الدفع', 'Supplier payments sent by accounts for your approval': 'دفعات الموردين المرسلة من الحسابات لموافقتك',
  'Pay to': 'الدفع إلى', 'Paid from': 'الدفع من', 'Paid from (our bank account)': 'الدفع من (حسابنا البنكي)', 'Paid from (our bank / account)': 'الدفع من (بنكنا / حسابنا)',
  'Paid on': 'تاريخ الدفع', 'Payment date': 'تاريخ الدفع', 'Payment ref': 'مرجع الدفع', 'Bank transfer reference': 'مرجع التحويل البنكي',
  'Enter the payment / transfer reference': 'أدخل مرجع الدفع / التحويل', 'Choose the bank account the payment was made from': 'اختر الحساب البنكي الذي تم الدفع منه',
  'Select bank account ▾': 'اختر الحساب البنكي ▾', 'Payment request not found': 'طلب الدفع غير موجود', 'Request': 'الطلب', 'Requests': 'الطلبات',
  'No requests yet.': 'لا توجد طلبات بعد.', 'Terms': 'الشروط', 'Terms: {n} days': 'الشروط: {n} يوم', 'VAT {n}%': 'ضريبة القيمة المضافة {n}%',
  'VAT {n}': 'ضريبة القيمة المضافة {n}', 'SAR excl. VAT': 'ريال بدون الضريبة', 'Total SAR': 'الإجمالي (ريال)', 'Amount SAR': 'المبلغ (ريال)',
  'Value SAR': 'القيمة (ريال)', 'Cost SAR': 'التكلفة (ريال)', 'Total (SAR, at cost)': 'الإجمالي (ريال، بسعر التكلفة)',
  'Value of accepted quantities by branch': 'قيمة الكميات المقبولة حسب الفرع', 'Top branches this month': 'أعلى الفروع هذا الشهر',
  'No valued issues yet this month. Add item cost prices to see values.': 'لا توجد قيم مصروفة هذا الشهر بعد. أضف أسعار تكلفة الأصناف لرؤية القيم.',
  'Click a branch to open its statement for October {n}.': 'اضغط على فرع لفتح كشفه لشهر أكتوبر {n}.',
  'Branch Statement': 'كشف الفرع', 'Monthly statement': 'الكشف الشهري', 'Everything issued to one branch in a month, valued at cost': 'كل ما صُرف لفرع واحد خلال شهر، بسعر التكلفة',
  'Select a branch and month.': 'اختر فرعًا وشهرًا.', 'Select branch ▾': 'اختر الفرع ▾', 'No accepted orders in this month.': 'لا توجد طلبات مقبولة في هذا الشهر.',
  'Unit cost': 'تكلفة الوحدة', 'Avg unit cost': 'متوسط تكلفة الوحدة', 'Cost price': 'سعر التكلفة', 'Current cost': 'التكلفة الحالية', 'New cost': 'التكلفة الجديدة',
  'Next cost': 'التكلفة القادمة', 'Last purchase': 'آخر شراء', 'No cost set yet.': 'لم تُحدد تكلفة بعد.', 'no cost': 'بدون تكلفة', 'Set item costs': 'تحديد تكاليف الأصناف',
  'Save cost': 'حفظ التكلفة', 'Save costs': 'حفظ التكاليف', 'Save new costs': 'حفظ التكاليف الجديدة', 'Cost saved': 'تم حفظ التكلفة', 'Cost changed': 'تم تغيير التكلفة',
  'New prices start on': 'الأسعار الجديدة تبدأ من', 'Fill blanks with last purchase price': 'املأ الفراغات بآخر سعر شراء', 'No purchase prices to copy': 'لا توجد أسعار شراء للنسخ',
  'Enter at least one cost': 'أدخل تكلفة واحدة على الأقل', 'history is kept.': 'يتم الاحتفاظ بالسجل.', 'e.g. Supplier price list Sept {n}': 'مثال: قائمة أسعار المورد سبتمبر {n}',
  'Items without a cost price': 'أصناف بدون سعر تكلفة', '{n} item(s) with stock have no cost price': '{n} صنف به مخزون بدون سعر تكلفة', 'they are valued at {n}.': 'تُقيّم بـ {n}.',
  'Total stock value': 'إجمالي قيمة المخزون', 'Stock value': 'قيمة المخزون', 'Quantity on hand at end of {n}/{n}/{n} × cost price': 'الكمية المتوفرة في نهاية {n}/{n}/{n} × سعر التكلفة',
  'On date': 'في تاريخ', 'No value': 'بدون قيمة', 'Items listed': 'الأصناف المدرجة',
  'What the factory produced from the raw chicken it used': 'ما أنتجه المصنع من الدجاج الخام المستخدم', 'Raw used': 'الخام المستخدم', 'Raw cost': 'تكلفة الخام',
  'Output at cost': 'المنتج بسعر التكلفة', 'Per raw unit': 'لكل وحدة خام', 'Produced per raw unit': 'المنتج لكل وحدة خام',
  'Close month': 'إقفال الشهر', 'Reopen': 'إعادة فتح', 'Month closed': 'تم إقفال الشهر', 'Month open': 'الشهر مفتوح', 'figures may still change': 'قد تتغير الأرقام',
  'Before closing': 'قبل الإقفال', 'Last closed month': 'آخر شهر مُقفل', 'Choose a month': 'اختر شهرًا', 'Closed / reopened': 'أُقفل / أُعيد فتحه',
  'This month still has open items (see the list).': 'لا يزال هذا الشهر به بنود مفتوحة (انظر القائمة).', '{n} order(s) not accepted': '{n} طلب غير مقبول',
  '{n} order(s) not received': '{n} طلب غير مستلم', 'Reason (required, kept in the change log)': 'السبب (مطلوب، يُحفظ في سجل التغييرات)',
  'A reason is required to reopen a month': 'السبب مطلوب لإعادة فتح الشهر', 'A reason is required': 'السبب مطلوب', 'Invalid month': 'شهر غير صحيح',
  'You cannot close a future month': 'لا يمكن إقفال شهر مستقبلي', 'Period locked': 'الفترة مُقفلة', 'changes for that month are not allowed': 'التغييرات لذلك الشهر غير مسموحة',
  'A closed month cannot be changed: no orders, receipts, counts, production, prices or costs dated in it': 'لا يمكن تعديل شهر مُقفل: لا طلبات أو استلامات أو جرد أو إنتاج أو أسعار أو تكاليف مؤرخة فيه',
  'Who changed what and when': 'من غيّر ماذا ومتى', 'entries cannot be edited or deleted': 'لا يمكن تعديل السجلات أو حذفها', 'every change and its source': 'كل تغيير ومصدره',
  'No changes in this period.': 'لا توجد تغييرات في هذه الفترة.', 'e.g. W{n}, Jish, PR-{n}': 'مثال: W{n}، Jish، PR-{n}',
  'Company details saved': 'تم حفظ بيانات الشركة', 'Company updated': 'تم تحديث الشركة', 'Company name': 'اسم الشركة', 'Company name is required': 'اسم الشركة مطلوب',
  'Save company details': 'حفظ بيانات الشركة', 'Shown on statements and payment requests': 'تظهر في الكشوف وطلبات الدفع', 'CR number': 'رقم السجل التجاري',
  'VAT number': 'الرقم الضريبي', 'VAT rate %': 'نسبة الضريبة %', 'VAT / CR': 'الضريبة / السجل', 'VAT rate must be between {n} and {n}': 'نسبة الضريبة يجب أن تكون بين {n} و {n}',
  'Company bank accounts': 'الحسابات البنكية للشركة', '+ Add bank account': '+ إضافة حساب بنكي', 'Bank': 'البنك', 'Bank details': 'البيانات البنكية',
  'Add bank details': 'إضافة البيانات البنكية', 'No IBAN': 'لا يوجد آيبان', 'No IBAN on file': 'لا يوجد آيبان مسجل', 'IBAN looks wrong (e.g. SA{n})': 'الآيبان يبدو غير صحيح (مثال: SA{n})',
  'Each company account needs a bank name': 'كل حساب للشركة يحتاج اسم البنك', 'Too many bank accounts': 'عدد كبير من الحسابات البنكية', 'Bank accounts must be a list': 'الحسابات البنكية يجب أن تكون قائمة',
  'The CFO picks one of these as "Paid from" when recording a payment.': 'يختار المدير المالي أحدها كـ "الدفع من" عند تسجيل الدفع.', 'e.g. Al Rajhi Bank': 'مثال: مصرف الراجحي',
  'Add supplier': 'إضافة مورد', 'Supplier added': 'تمت إضافة المورد', 'Supplier saved': 'تم حفظ المورد', 'Supplier updated': 'تم تحديث المورد',
  'Supplier name is required': 'اسم المورد مطلوب', 'A supplier with that name already exists': 'يوجد مورد بهذا الاسم', 'Supplier not found': 'المورد غير موجود',
  'Contact': 'جهة الاتصال', 'Contact person': 'الشخص المسؤول', 'Payment terms (days)': 'شروط الدفع (أيام)', 'Contractors': 'المقاولون',

  // ── maintenance ──
  'Report a problem': 'الإبلاغ عن مشكلة', 'Report a problem and follow it until it is fixed': 'أبلغ عن مشكلة وتابعها حتى تُصلح', 'New job': 'عمل جديد',
  'New maintenance job': 'عمل صيانة جديد', 'Maintenance Jobs': 'أعمال الصيانة', 'Maintenance work': 'أعمال الصيانة', 'Job': 'العمل', 'Open job': 'فتح العمل',
  'Open jobs': 'الأعمال المفتوحة', 'Open jobs by type': 'الأعمال المفتوحة حسب النوع', 'Job closed': 'تم إغلاق العمل', 'Job open': 'العمل مفتوح', 'Job not found': 'العمل غير موجود',
  'All jobs': 'كل الأعمال', 'No jobs.': 'لا توجد أعمال.', 'Jobs finished': 'الأعمال المنجزة', 'Current job': 'العمل الحالي', 'Create job': 'إنشاء عمل',
  'Your request goes to the maintenance supervisor': 'يذهب طلبك إلى مشرف الصيانة', 'You can follow the progress under Maintenance.': 'يمكنك متابعة التقدم من قسم الصيانة.',
  'What kind of problem?': 'ما نوع المشكلة؟', 'Short description': 'وصف مختصر', 'Describe the problem in a few words': 'صف المشكلة في كلمات قليلة',
  'Where exactly, since when, anything already tried': 'أين بالضبط، ومنذ متى، وما الذي جُرّب', 'e.g. Freezer door light not working': 'مثال: إضاءة باب الفريزر لا تعمل',
  'Priority': 'الأولوية', 'Urgent': 'عاجل', 'High': 'عالية', 'Normal': 'عادية', 'Low': 'منخفضة', 'Urgent — stops work': 'عاجل — يوقف العمل', 'stops work': 'يوقف العمل',
  'Urgent and open': 'عاجل ومفتوح', 'Choose a category': 'اختر الفئة', 'Choose where the work is': 'اختر مكان العمل', 'Choose the branch': 'اختر الفرع',
  'Choose vehicle or equipment': 'اختر المركبة أو المعدة', 'Choose the vehicle': 'اختر المركبة', 'Select vehicle ▾': 'اختر المركبة ▾',
  'Problem': 'المشكلة', 'Place': 'المكان', 'All places': 'كل الأماكن', 'Reported': 'تاريخ البلاغ', 'Reported by': 'المُبلّغ', 'Assigned to': 'مُسند إلى',
  'Vehicle': 'مركبة', 'Equipment': 'معدات', 'Vehicle / equipment': 'المركبة / المعدة', 'Electricity': 'الكهرباء', 'Plumbing': 'السباكة', 'Lights': 'الإضاءة',
  'Switches & sockets': 'المفاتيح والأفياش', 'Cars & vehicles': 'السيارات والمركبات', 'Hardware & equipment': 'الأجهزة والمعدات', 'Software & systems': 'البرامج والأنظمة',
  'Government requirements': 'المتطلبات الحكومية', 'Other': 'أخرى', 'Mandatory': 'إلزامي', 'Mandatory work': 'الأعمال الإلزامية', 'Mandatory Schedules': 'الجداول الإلزامية',
  'A request or a mandatory job': 'طلب أو عمل إلزامي', 'Mandatory work — next {n} days': 'الأعمال الإلزامية — الأيام {n} القادمة',
  'In progress': 'قيد التنفيذ', 'Work in progress.': 'العمل قيد التنفيذ.', 'Assigned, not started': 'مُسند، لم يبدأ', 'Not started yet.': 'لم يبدأ بعد.',
  'Waiting for the work to start.': 'بانتظار بدء العمل.', 'Done — to check': 'منجز — للتدقيق', 'Done — waiting for the supervisor': 'منجز — بانتظار المشرف',
  'waiting for the supervisor': 'بانتظار المشرف', 'Waiting for the maintenance supervisor.': 'بانتظار مشرف الصيانة.', 'Finished': 'منتهي', 'Finished.': 'انتهى.',
  'Start work': 'بدء العمل', 'Work started': 'بدأ العمل', 'work started': 'بدأ العمل', 'Mark as done': 'تحديد كمنجز', 'Marked as done': 'تم التحديد كمنجز',
  'Work done': 'العمل المنجز', 'work done': 'العمل المنجز', 'What was done?': 'ما الذي تم؟', 'Write what was done': 'اكتب ما تم إنجازه', 'Work is done': 'تم إنجاز العمل',
  'check it and close the job.': 'دققه وأغلق العمل.', 'the supervisor will check it.': 'سيدققه المشرف.', 'Close job': 'إغلاق العمل',
  'Confirm the work was checked and is complete.': 'أكّد أن العمل تم تدقيقه وأنه مكتمل.', 'Send back': 'إرجاع', 'Sent back': 'تم الإرجاع',
  'Send back to the technician?': 'إرجاع للفني؟', 'What still needs doing?': 'ما الذي لا يزال مطلوبًا؟', 'Say what still needs doing': 'اذكر ما لا يزال مطلوبًا',
  'Cancel job': 'إلغاء العمل', 'Reason (the requester will see it)': 'السبب (سيراه مقدم الطلب)', 'Assign a technician or contractor.': 'أسند فنيًا أو مقاولًا.',
  'Assigning a technician or contractor sets the job to Assigned.': 'إسناد فني أو مقاول يجعل حالة العمل مُسند.', 'Technician / staff': 'الفني / الموظف',
  'Contractor': 'المقاول', 'Contractor / agent': 'المقاول / الوكيل', 'Outside contractor': 'مقاول خارجي', '…or new contractor': '…أو مقاول جديد',
  'Own technicians': 'الفنيون الداخليون', 'Own maintenance staff': 'فريق الصيانة الداخلي', 'each has a login to see and finish their jobs': 'لكل منهم دخول لرؤية أعماله وإنجازها',
  'Add technician': 'إضافة فني', 'Technician added': 'تمت إضافة الفني', 'No technicians.': 'لا يوجد فنيون.', 'Technician not found': 'الفني غير موجود', 'Unknown technician': 'فني غير معروف',
  'Unknown contractor': 'مقاول غير معروف', 'No contractor on this job': 'لا يوجد مقاول لهذا العمل', 'Contractor invoice no.': 'رقم فاتورة المقاول', 'Only for contractors': 'للمقاولين فقط',
  'Own technician cost (parts, materials).': 'تكلفة الفني الداخلي (قطع، مواد).', 'Contractor bills go to accounts for checking and payment.': 'فواتير المقاولين تذهب للحسابات للتدقيق والدفع.',
  'Enter the contractor invoice number first': 'أدخل رقم فاتورة المقاول أولًا', 'Enter the cost first': 'أدخل التكلفة أولًا',
  'The contractor bill is already checked / requested': 'فاتورة المقاول مُدققة / مطلوبة مسبقًا', 'cannot change the contractor': 'لا يمكن تغيير المقاول',
  'Only the supervisor or accounts can enter costs': 'المشرف أو الحسابات فقط يمكنهم إدخال التكاليف', 'Only the maintenance supervisor can do this': 'مشرف الصيانة فقط يمكنه ذلك',
  'Supervisor only': 'للمشرف فقط', 'Supervisor and accounts only': 'للمشرف والحسابات فقط', 'No access to maintenance': 'لا توجد صلاحية للصيانة',
  'Accounts cannot open maintenance jobs': 'لا يمكن للحسابات فتح أعمال صيانة', 'Technicians cannot open jobs': 'لا يمكن للفنيين فتح أعمال', 'ask the supervisor': 'اسأل المشرف',
  'Notes cannot be added to this job': 'لا يمكن إضافة ملاحظات لهذا العمل', 'You cannot cancel this job': 'لا يمكنك إلغاء هذا العمل', 'You cannot finish this job': 'لا يمكنك إنهاء هذا العمل',
  'You cannot start this job': 'لا يمكنك بدء هذا العمل', 'This job is finished': 'هذا العمل منتهٍ', 'The work is not finished yet': 'العمل لم ينتهِ بعد',
  'You cannot report on that vehicle / equipment': 'لا يمكنك الإبلاغ عن هذه المركبة / المعدة', 'Invalid category': 'فئة غير صحيحة', 'Invalid priority': 'أولوية غير صحيحة',
  'No open maintenance requests.': 'لا توجد طلبات صيانة مفتوحة.', 'New requests to assign': 'طلبات جديدة للإسناد', 'To close': 'للإغلاق', 'To do': 'للتنفيذ', 'Work to do': 'أعمال للتنفيذ',
  'Recently finished': 'المنتهية مؤخرًا', 'Closed in the last {n} days': 'أُغلقت خلال آخر {n} يوم', 'Overdue only': 'المتأخرة فقط', 'Nothing scheduled.': 'لا يوجد شيء مجدول.',
  'Repeating work': 'الأعمال المتكررة', 'a job is created automatically before each due date': 'يُنشأ عمل تلقائيًا قبل كل تاريخ استحقاق', 'Add schedule': 'إضافة جدول',
  'Repeat every': 'التكرار كل', 'Repeats': 'التكرار', 'Every month': 'كل شهر', 'Every {n} months': 'كل {n} أشهر', 'Every {n} weeks': 'كل {n} أسابيع', 'Every {n} days': 'كل {n} يوم',
  'Next due': 'الاستحقاق القادم', 'Next due date': 'تاريخ الاستحقاق القادم', 'Create the job … days before': 'أنشئ العمل قبل … يوم', 'Checklist / details': 'قائمة التحقق / التفاصيل',
  'Schedule saved': 'تم حفظ الجدول', 'Schedule not found': 'الجدول غير موجود', 'Paused': 'متوقف', '{n} job(s) so far': '{n} عمل حتى الآن', '{n} job(s)': '{n} عمل',
  'No schedules yet. Add things like vehicle services, fire extinguisher checks, AC filter cleaning or pest control.': 'لا توجد جداول بعد. أضف أشياء مثل صيانة المركبات، وفحص طفايات الحريق، وتنظيف فلاتر المكيفات، ومكافحة الحشرات.',
  'Choose days, weeks or months': 'اختر أيامًا أو أسابيع أو أشهر', 'Title is required': 'العنوان مطلوب', 'Name is required': 'الاسم مطلوب',
  'Government licenses, certificates and vehicle papers': 'التراخيص الحكومية والشهادات وأوراق المركبات', 'with expiry reminders': 'مع تذكير بالانتهاء',
  'Add document': 'إضافة وثيقة', 'Document': 'الوثيقة', 'Documents': 'الوثائق', 'Document saved': 'تم حفظ الوثيقة', 'Document not found': 'الوثيقة غير موجودة',
  'No documents.': 'لا توجد وثائق.', 'All documents are valid.': 'كل الوثائق سارية.', 'Valid': 'سارية', 'Expired': 'منتهية', 'Expiring soon': 'تنتهي قريبًا',
  'Expires': 'تنتهي', 'Expires on': 'تاريخ الانتهاء', 'Issued': 'الإصدار', 'Issued on': 'تاريخ الإصدار', 'Days left': 'الأيام المتبقية', 'Documents expired': 'وثائق منتهية',
  'Documents expiring soon': 'وثائق تنتهي قريبًا', 'Documents to renew': 'وثائق للتجديد', 'Choose the document type': 'اختر نوع الوثيقة', 'Reference / license no.': 'المرجع / رقم الترخيص',
  'Warn … days before': 'التنبيه قبل … يوم', 'remind {n}d before': 'تذكير قبل {n} يوم', 'Start renewal job': 'بدء عمل التجديد', 'Renewal': 'التجديد', 'Renewed': 'تم التجديد',
  'Renewal saved': 'تم حفظ التجديد', 'Save renewal': 'حفظ التجديد', 'New expiry date': 'تاريخ الانتهاء الجديد', 'Enter the new expiry date to update the document register.': 'أدخل تاريخ الانتهاء الجديد لتحديث سجل الوثائق.',
  'The new expiry date must be after the current one': 'تاريخ الانتهاء الجديد يجب أن يكون بعد الحالي', 'A renewal job is already open for this document': 'يوجد عمل تجديد مفتوح لهذه الوثيقة',
  'Civil Defense certificate': 'شهادة الدفاع المدني', 'Vehicle insurance': 'تأمين المركبة', 'Register': 'السجل',
  'Things that get maintained': 'الأشياء التي تُصان', 'pick them on jobs, schedules and documents': 'اخترها في الأعمال والجداول والوثائق', 'Add vehicle or equipment': 'إضافة مركبة أو معدة',
  'Nothing added yet': 'لم يُضف شيء بعد', 'add the delivery vans first.': 'أضف فانات التوصيل أولًا.', 'Plate / serial': 'اللوحة / الرقم التسلسلي', 'Plate / serial no.': 'رقم اللوحة / التسلسلي',
  'Kept at': 'موجود في', 'Choose where it is kept': 'اختر مكان وجوده', 'Branch (if kept at a branch)': 'الفرع (إن كان في فرع)', 'Inactive (no longer needed)': 'غير نشط (لم يعد مطلوبًا)',
  'Unknown vehicle / equipment': 'مركبة / معدة غير معروفة', 'Showing one vehicle / equipment only.': 'عرض مركبة / معدة واحدة فقط.', 'Maint asset added': 'تمت إضافة أصل صيانة',
  'Finished jobs {n}/{n}/{n} – {n}/{n}/{n}': 'الأعمال المنتهية {n}/{n}/{n} – {n}/{n}/{n}', 'No finished jobs in this period.': 'لا توجد أعمال منتهية في هذه الفترة.',
  'By type': 'حسب النوع', 'By place': 'حسب المكان', 'By contractor': 'حسب المقاول', 'By vehicle / equipment': 'حسب المركبة / المعدة',
  'Contractor bills from maintenance jobs': 'فواتير المقاولين من أعمال الصيانة', 'check them, then add them to a payment request': 'دققها ثم أضفها إلى طلب دفع',
  'Bills': 'الفواتير', 'No bills here.': 'لا توجد فواتير هنا.', 'Bill checked': 'تم تدقيق الفاتورة', 'Mark bill as checked': 'تحديد الفاتورة كمُدققة',
  'Add to payment request': 'إضافة لطلب دفع', 'Maintenance bills to check': 'فواتير صيانة للتدقيق', 'Supplier invoices to check ({n} days)': 'فواتير موردين للتدقيق ({n} يوم)',
  'Maint requested': 'طلب صيانة', 'Maint assigned': 'إسناد صيانة', 'Maint started': 'بدء صيانة', 'Maint done': 'إنجاز صيانة', 'Maint closed': 'إغلاق صيانة',
  'Maint rejected': 'رفض صيانة', 'Maint cost': 'تكلفة صيانة', 'Maint bill checked': 'تدقيق فاتورة صيانة', 'Maint doc added': 'إضافة وثيقة صيانة',
  'Maint schedule added': 'إضافة جدول صيانة', 'Maint scheduled': 'جدولة صيانة', 'Remind days: {n}–{n}': 'أيام التذكير: {n}–{n}', 'Create-ahead days: {n}–{n}': 'أيام الإنشاء المسبق: {n}–{n}',
  'Repeat every: {n}–{n}': 'التكرار كل: {n}–{n}',

  'Search item or code… / بحث': 'ابحث بالصنف أو الرمز…',
  'Accept & finalize': 'قبول واعتماد', 'Alert': 'تنبيه', 'Approved by': 'وافق عليه', 'Assign & plan': 'الإسناد والتخطيط', 'Check & close': 'التدقيق والإغلاق',
  'Company name (Arabic)': 'اسم الشركة (عربي)', 'Cost excl. VAT': 'التكلفة بدون الضريبة', 'Date & time': 'التاريخ والوقت', 'Default routes & drivers': 'المسارات والسائقون الافتراضيون',
  'Differences are what branches reported at receiving': 'الفروقات هي ما أبلغت عنه الفروع عند الاستلام', 'From factory': 'من المصنع', 'From warehouse': 'من المستودع',
  'Issued to branches this month': 'المصروف للفروع هذا الشهر', 'Municipality license (Baladiya)': 'رخصة البلدية', 'No differences reported.': 'لم يُبلّغ عن فروقات.',
  'Only items without a cost ({n})': 'الأصناف بدون تكلفة فقط ({n})', 'Open payment requests': 'طلبات الدفع المفتوحة', 'Paid this month': 'المدفوع هذا الشهر',
  'Prepared by': 'أعدّه', 'Receipts': 'الاستلامات', 'Recently received': 'المستلم مؤخرًا', 'Review & accept': 'المراجعة والقبول', 'Review & confirm': 'المراجعة والتأكيد',
  'Send request': 'إرسال الطلب', 'Started': 'بدأ', 'Total to pay': 'الإجمالي للدفع', 'Vehicle registration (Istimara)': 'استمارة المركبة', 'Work': 'العمل',
  'Mandatory (supervisor)': 'إلزامي (المشرف)', 'Supervisor': 'المشرف', 'Accounts (Accounts)': 'الحسابات', 'units across': 'وحدة عبر', 'Fleet desk': 'مكتب الأسطول',
  'Outside contractors are added on a job ("new contractor"). Their bank details are kept by accounts under Company & Suppliers.': 'يُضاف المقاولون الخارجيون من داخل العمل ("مقاول جديد"). تحتفظ الحسابات ببياناتهم البنكية في الشركة والموردين.',
  'Health certificate': 'الشهادة الصحية', 'Commercial registration (CR)': 'السجل التجاري', 'Vehicle inspection (Fahas)': 'الفحص الدوري',
  // ── administration ──
  'Administration': 'الإدارة', 'Administrator': 'مدير النظام', 'Users': 'المستخدمون', 'Settings': 'الإعدادات', 'Manager': 'مدير',
  'Users, branches, items and settings': 'المستخدمون والفروع والأصناف والإعدادات', 'Active users': 'المستخدمون النشطون',
  'Have not chosen a password yet': 'لم يختاروا كلمة مرور بعد', 'Active items': 'الأصناف النشطة', 'Order cut-off': 'موعد إغلاق الطلبات',
  'Change': 'تغيير', 'No cut-off': 'بدون موعد إغلاق', 'Everyone who can sign in': 'كل من يستطيع الدخول', 'Add user': 'إضافة مستخدم',
  'Search name or username…': 'ابحث بالاسم أو اسم المستخدم…', 'Branch / source': 'الفرع / المصدر', 'Has not chosen a password': 'لم يختر كلمة مرور',
  'Switched off': 'موقوف', 'Reset password': 'إعادة تعيين كلمة المرور', 'Create user': 'إنشاء المستخدم', 'User created': 'تم إنشاء المستخدم',
  'Drivers are added by the warehouse manager under Drivers, and technicians by the maintenance supervisor. You can reset their passwords here.': 'يضيف مدير المستودع السائقين من شاشة السائقين، ويضيف مشرف الصيانة الفنيين. يمكنك إعادة تعيين كلمات مرورهم من هنا.',
  'A temporary password is created for you to hand over.': 'تُنشأ كلمة مرور مؤقتة لتسلّمها للشخص.', 'e.g. ali': 'مثال: ali',
  'Branch (for a branch user)': 'الفرع (لمستخدم فرع)', 'Warehouse or factory (for a manager)': 'المستودع أو المصنع (للمدير)',
  'Warehouse / Factory Manager': 'مدير المستودع / المصنع',
  'Give these to the person. They will choose their own password when they first sign in.': 'سلّم هذه البيانات للشخص. سيختار كلمة مروره عند أول دخول.',
  'This password is shown only now. If it is lost, use “Reset password”.': 'تظهر كلمة المرور هذه الآن فقط. إذا فُقدت استخدم “إعادة تعيين كلمة المرور”.',
  'Can sign in': 'يستطيع الدخول', 'They are signed out everywhere and must use a new temporary password.': 'سيُسجَّل خروجه من كل الأجهزة وعليه استخدام كلمة مرور مؤقتة جديدة.',
  'New temporary password': 'كلمة مرور مؤقتة جديدة', 'Each branch has its own login for ordering and receiving': 'لكل فرع دخوله الخاص للطلب والاستلام',
  'Add branch': 'إضافة فرع', 'Create branch': 'إنشاء الفرع', 'Branch name': 'اسم الفرع',
  'The default driver and delivery order are set by the warehouse manager under Drivers & Picking.': 'يحدد مدير المستودع السائق الافتراضي وترتيب التوصيل من السائقون والتجهيز.',
  'A login for the branch is created with a temporary password.': 'يُنشأ دخول للفرع بكلمة مرور مؤقتة.',
  'Closing a branch switches off its logins. Its history is kept.': 'إغلاق الفرع يوقف حسابات دخوله. يبقى سجله محفوظًا.',
  'What the warehouse and the factory stock and supply': 'ما يخزّنه ويورّده المستودع والمصنع', 'Add item': 'إضافة صنف', 'Item added': 'تمت إضافة الصنف',
  'Branches order it': 'تطلبه الفروع', 'Branches can order it': 'يمكن للفروع طلبه', 'In use': 'مستخدم', 'Not in use': 'غير مستخدم',
  'An item’s code cannot be changed, and items are never deleted: switch one off instead so its history stays. Cost prices are set by accounts under Item Costs.': 'لا يمكن تغيير رمز الصنف، ولا تُحذف الأصناف: أوقف الصنف بدلًا من ذلك ليبقى سجله. تحدد الحسابات أسعار التكلفة من تكاليف الأصناف.',
  'English name': 'الاسم بالإنجليزية', 'Arabic name': 'الاسم بالعربية', '…or a new category': '…أو فئة جديدة', 'Leave empty to use the list': 'اتركه فارغًا لاستخدام القائمة',
  'carton, kg, bag…': 'كرتون، كجم، كيس…', 'Rules that apply to every branch': 'قواعد تنطبق على كل الفروع', 'Save settings': 'حفظ الإعدادات', 'Settings saved': 'تم حفظ الإعدادات',
  'After this time, branches can no longer send or change an order for that delivery day. The warehouse can still adjust accepted quantities.': 'بعد هذا الوقت لا تستطيع الفروع إرسال أو تعديل طلب ذلك اليوم. يبقى بإمكان المستودع تعديل الكميات المقبولة.',
  'Ordering closes at (leave empty for no cut-off)': 'يُغلق الطلب الساعة (اتركه فارغًا لعدم الإغلاق)', 'On which day': 'في أي يوم',
  'The day before delivery': 'اليوم السابق للتوصيل', 'On the delivery day': 'يوم التوصيل نفسه', 'Two days before delivery': 'قبل التوصيل بيومين',
  'the day before delivery': 'اليوم السابق للتوصيل', 'on the delivery day': 'يوم التوصيل نفسه', 'two days before delivery': 'قبل التوصيل بيومين',
  'Example: 22:00 and “the day before delivery” means Wednesday’s order must be sent by Tuesday 22:00.': 'مثال: 22:00 و“اليوم السابق للتوصيل” يعني أن طلب الأربعاء يجب إرساله قبل الثلاثاء 22:00.',
  'Username: {n}–{n} letters, numbers, dot, dash or underscore': 'اسم المستخدم: من {n} إلى {n} حرفًا، أرقام، نقطة، شرطة أو شرطة سفلية',
  'Choose a role': 'اختر الدور', 'Choose warehouse or factory': 'اختر المستودع أو المصنع', 'User not found': 'المستخدم غير موجود',
  'You cannot switch off your own account': 'لا يمكنك إيقاف حسابك', 'At least one administrator must stay active': 'يجب أن يبقى مدير نظام واحد نشطًا على الأقل',
  'Switch the user on first': 'فعّل المستخدم أولًا', 'Branch name is required': 'اسم الفرع مطلوب', 'A branch with that name already exists': 'يوجد فرع بهذا الاسم',
  'This branch still has {n} order(s) in progress': 'لا يزال لهذا الفرع {n} طلب قيد التنفيذ', 'finish or reject them first': 'أنهِها أو ارفضها أولًا',
  'English name is required': 'الاسم بالإنجليزية مطلوب', 'Category is required': 'الفئة مطلوبة', 'That item code already exists': 'رمز الصنف موجود مسبقًا',
  'Code: {n}–{n} letters, numbers or dashes (e.g. W{n})': 'الرمز: من {n} إلى {n} حرفًا أو رقمًا أو شرطة (مثال: W{n})',
  'Time must look like {n}:{n}': 'الوقت يجب أن يكون بالشكل {n}:{n}', 'Choose when ordering closes': 'اختر متى يُغلق الطلب',
  'Add drivers from the warehouse manager’s Drivers screen': 'أضف السائقين من شاشة السائقين لدى مدير المستودع',
  // ── quick fill & cut-off on the order screen ──
  'Quick fill': 'تعبئة سريعة', 'Same as last order': 'مثل آخر طلب', 'Usual for this weekday': 'المعتاد لهذا اليوم من الأسبوع',
  'Fills the quantities; you can change them before sending.': 'يعبّئ الكميات؛ يمكنك تعديلها قبل الإرسال.', 'Replace the quantities you entered?': 'استبدال الكميات التي أدخلتها؟',
  'Replace': 'استبدال', '{n} items filled': 'تمت تعبئة {n} أصناف', 'check and send': 'راجع وأرسل', 'No earlier order to copy': 'لا يوجد طلب سابق لنسخه',
  'Not enough earlier orders on this weekday yet to work out a usual order': 'لا توجد طلبات سابقة كافية في هذا اليوم من الأسبوع لحساب الطلب المعتاد',
  'The date of this draft ({n}-{n}-{n}) has passed': 'تاريخ هذه المسودة ({n}-{n}-{n}) قد مضى', 'start a new order': 'ابدأ طلبًا جديدًا',
  'Ordering for {n}-{n}-{n} closed at {n}:{n}': 'أُغلق الطلب ليوم {n}-{n}-{n} الساعة {n}:{n}',
  'call the warehouse to change this order': 'اتصل بالمستودع لتعديل هذا الطلب', 'start a new order for a later date': 'ابدأ طلبًا جديدًا لتاريخ لاحق',
  // ── purchasing ──
  'Purchase Orders': 'أوامر الشراء', 'Purchase Order': 'أمر شراء', 'New purchase order': 'أمر شراء جديد', 'Write-offs & Returns': 'الإتلاف والمرتجعات', 'Losses': 'الفاقد',
  'Orders to suppliers, from request to delivery': 'الطلبات من الموردين، من الطلب حتى التسليم', 'Orders to suppliers': 'الطلبات من الموردين',
  'the large ones wait for your approval': 'الكبيرة منها تنتظر موافقتك', 'Partly delivered': 'تسليم جزئي', 'Rejected / cancelled': 'مرفوض / ملغى',
  '{n} purchase order waiting for your approval': 'أمر شراء واحد بانتظار موافقتك', '{n} purchase orders waiting for your approval': '{n} أوامر شراء بانتظار موافقتك',
  'Purchase orders waiting for your approval': 'أوامر شراء بانتظار موافقتك',
  'Suggested orders': 'طلبات مقترحة', 'From the last {n} days of usage': 'من استهلاك آخر {n} يومًا', 'delivery {n} days': 'التسليم {n} أيام', 'keep {n} days of stock': 'مخزون يكفي {n} أيام',
  'No supplier yet': 'لا يوجد مورد بعد', 'about SAR {n}': 'حوالي {n} ريال', 'Create order': 'إنشاء الطلب', 'In stock': 'في المخزون', 'On order': 'قيد الطلب',
  'Used per day': 'الاستهلاك اليومي', 'Lasts': 'يكفي', '{n} days': '{n} أيام', 'Suggested': 'المقترح', 'Number': 'الرقم', 'Expected': 'المتوقع', 'No purchase orders here.': 'لا توجد أوامر شراء هنا.',
  'What you want the supplier to deliver': 'ما تريد من المورد تسليمه', 'Expected delivery': 'التسليم المتوقع', 'Note to the supplier (optional)': 'ملاحظة للمورد (اختياري)',
  'Place order': 'تأكيد الطلب', 'Draft saved': 'تم حفظ المسودة', 'It goes to the administrator for approval first.': 'يذهب أولًا إلى مدير النظام للموافقة.',
  'It is approved straight away and ready to send to the supplier.': 'يُعتمد مباشرة ويكون جاهزًا للإرسال إلى المورد.',
  'Edit and place': 'تعديل وتأكيد', 'Receive delivery': 'استلام التوريد', 'Mark as sent to supplier': 'تحديد كمُرسل للمورد', 'Cancel order': 'إلغاء الطلب',
  'Close — rest not coming': 'إغلاق — الباقي لن يصل', 'Marked as sent': 'تم التحديد كمُرسل', 'Supplier': 'المورد', 'Deliver to': 'التسليم إلى', 'Ordered by': 'طلبه',
  'Within the limit': 'ضمن الحد', 'Ordered': 'المطلوب', 'Still to come': 'المتبقي', 'Total SAR (before VAT)': 'الإجمالي بالريال (قبل الضريبة)', 'Deliveries': 'التوريدات',
  'Receipt': 'الاستلام', 'Received by': 'استلمه', 'Approved. Print or share it with the supplier, then mark it as sent.': 'تم الاعتماد. اطبعه أو شاركه مع المورد ثم حدده كمُرسل.',
  'When the goods arrive, press Receive delivery.': 'عند وصول البضاعة اضغط استلام التوريد.', 'Waiting for the administrator': 'بانتظار مدير النظام',
  'Nothing has been delivered on it yet.': 'لم يُسلَّم منه شيء بعد.', 'Reason (the manager will see it)': 'السبب (سيراه المدير)', 'Why will the rest not be delivered?': 'لماذا لن يُسلَّم الباقي؟',
  'Close order': 'إغلاق الطلب', 'Closed with items not delivered': 'أُغلق مع أصناف لم تُسلَّم', 'enter what actually arrived': 'أدخل ما وصل فعليًا',
  'Already delivered': 'سُلِّم مسبقًا', 'Arrived now': 'وصل الآن', 'Confirm & add to stock': 'تأكيد وإضافة للمخزون',
  'Quantities are filled with what is still to come. Change them to what really arrived. If the delivery note shows a different price, change the price: accounts will see the difference.': 'الكميات معبأة بالمتبقي. غيّرها إلى ما وصل فعليًا. إذا كان السعر في سند التسليم مختلفًا فغيّر السعر: سترى الحسابات الفرق.',
  'Use whole numbers for quantities and numbers like {n} for prices': 'استخدم أرقامًا صحيحة للكميات وأرقامًا مثل {n} للأسعار',
  'Order fully delivered': 'تم تسليم الطلب كاملًا', 'Delivery recorded': 'تم تسجيل التوريد',
  'Stock that leaves or comes back outside normal orders': 'مخزون يخرج أو يعود خارج الطلبات العادية', 'Write off': 'إتلاف', 'Return to supplier': 'إرجاع للمورد', 'Return from branch': 'مرتجع من فرع',
  'Stock that is gone: expired, damaged or missing. It leaves stock and shows in the losses report.': 'مخزون مفقود: منتهي أو تالف أو ناقص. يخرج من المخزون ويظهر في تقرير الفاقد.',
  'Goods sent back to a supplier. They leave stock; accounts can claim the value.': 'بضاعة أُعيدت إلى المورد. تخرج من المخزون؛ ويمكن للحسابات المطالبة بقيمتها.',
  'Goods a branch sent back to you. They go back into stock.': 'بضاعة أعادها الفرع إليك. تعود إلى المخزون.', 'What happened': 'ماذا حدث',
  'Last {n} days': 'آخر {n} يوم', 'What': 'ماذا', 'Nothing recorded.': 'لم يُسجَّل شيء.', 'Write off this stock?': 'إتلاف هذا المخزون؟',
  'Return this to the supplier?': 'إرجاع هذا إلى المورد؟', 'Put this back into stock?': 'إعادة هذا إلى المخزون؟', 'Recorded': 'تم التسجيل',
  'Written off': 'مُتلف', 'Returned to supplier': 'مُرجع للمورد', 'Returned from branch': 'مرتجع من الفرع', 'Lost or missing': 'مفقود أو ناقص', 'Quality problem': 'مشكلة جودة',
  'Wrong item': 'صنف خاطئ', 'Delivered too much': 'توريد زائد', 'Not needed': 'غير مطلوب', 'Damaged': 'تالف',
  'Stock written off, valued at cost': 'المخزون المُتلف بسعر التكلفة', 'Units written off': 'وحدات مُتلفة', 'Returned to suppliers': 'مرتجعات للموردين',
  'Returned from branches': 'مرتجعات من الفروع', 'By reason': 'حسب السبب', 'Every entry': 'كل القيود', 'Nothing written off in this period.': 'لا يوجد إتلاف في هذه الفترة.',
  'Nothing recorded in this period.': 'لم يُسجَّل شيء في هذه الفترة.', '(no cost)': '(بدون تكلفة)',
  '{n} written-off line(s) have no cost price, so they count as SAR {n}. Accounts can set costs under Item Costs.': '{n} بند مُتلف بدون سعر تكلفة فيُحسب بـ {n} ريال. يمكن للحسابات تحديد التكاليف من تكاليف الأصناف.',
  'Invoice price is higher than the order': 'سعر الفاتورة أعلى من أمر الشراء', 'More delivered than ordered': 'المُسلَّم أكثر من المطلوب', 'Not on the order': 'ليس في أمر الشراء',
  'Matches the order': 'مطابق لأمر الشراء', 'Delivered so far': 'المُسلَّم حتى الآن', 'Order price': 'سعر الطلب', 'Invoice price': 'سعر الفاتورة', 'Check': 'التدقيق', 'OK': 'سليم',
  'This invoice differs from the purchase order. Say why it is accepted.': 'هذه الفاتورة تختلف عن أمر الشراء. اذكر سبب قبولها.', 'Why is it accepted? (required)': 'لماذا قُبلت؟ (مطلوب)',
  'This invoice differs from the purchase order': 'هذه الفاتورة تختلف عن أمر الشراء', 'write a note saying why it is accepted': 'اكتب ملاحظة بسبب قبولها',
  'Purchase orders': 'أوامر الشراء', 'Orders to suppliers above the limit wait for your approval. Smaller ones are approved automatically.': 'أوامر الشراء فوق الحد تنتظر موافقتك. الأصغر تُعتمد تلقائيًا.',
  'Approval needed above (SAR)': 'الموافقة مطلوبة فوق (ريال)', 'Reorder suggestions': 'اقتراحات إعادة الطلب', 'Used to suggest what to order and how much.': 'تُستخدم لاقتراح ما يُطلب وكميته.',
  'Days a supplier takes to deliver': 'أيام التوريد من المورد', 'Days of stock to keep after a delivery': 'أيام المخزون المطلوب بعد التوريد', 'Save purchasing settings': 'حفظ إعدادات الشراء',
  'Only the warehouse or factory manager can do this': 'مدير المستودع أو المصنع فقط يمكنه ذلك', 'Only the administrator can do this': 'مدير النظام فقط يمكنه ذلك',
  'Purchase order not found': 'أمر الشراء غير موجود', 'This purchase order has already been placed and can no longer be changed': 'تم تأكيد أمر الشراء ولا يمكن تعديله',
  'Unknown supplier': 'مورد غير معروف', 'Choose the supplier': 'اختر المورد', 'This purchase order is not waiting for approval': 'أمر الشراء ليس بانتظار الموافقة',
  'Only an approved purchase order can be sent to the supplier': 'يمكن إرسال أمر الشراء المعتمد فقط إلى المورد', 'Say why the rest will not be delivered': 'اذكر لماذا لن يُسلَّم الباقي',
  'This purchase order can no longer be cancelled': 'لا يمكن إلغاء أمر الشراء الآن', 'This purchase order is still waiting for approval': 'أمر الشراء لا يزال بانتظار الموافقة',
  'This purchase order is not open for receiving': 'أمر الشراء غير مفتوح للاستلام', 'That item is not on this purchase order': 'هذا الصنف ليس في أمر الشراء', 'receive it separately': 'استلمه بشكل منفصل',
  'Choose what happened': 'اختر ما حدث', 'The date cannot be in the future': 'لا يمكن أن يكون التاريخ في المستقبل', 'Choose a reason': 'اختر السبب',
  'Write a short note explaining the reason': 'اكتب ملاحظة قصيرة توضح السبب', 'Enter the approval limit in SAR ({n} = every order needs approval)': 'أدخل حد الموافقة بالريال ({n} = كل طلب يحتاج موافقة)',
  'Delivery days must be between {n} and {n}': 'أيام التوريد يجب أن تكون بين {n} و {n}', 'Days of stock to keep must be between {n} and {n}': 'أيام المخزون يجب أن تكون بين {n} و {n}',
  // ── branch stock, waste, transfers, photos, expiry ──
  'Stock & Waste': 'المخزون والهدر', 'Count what is in the branch, record waste, and move stock between branches': 'اجرد ما في الفرع، سجّل الهدر، وانقل المخزون بين الفروع',
  'Waste': 'الهدر', 'Transfers': 'التحويلات', 'Usage': 'الاستهلاك', 'Branch Stock': 'مخزون الفروع', 'Expiry Dates': 'تواريخ الانتهاء',
  'Count at closing time. Enter only the items you counted; leave the others empty. A count shows how much the branch really used.': 'اجرد عند الإغلاق. أدخل الأصناف التي جردتها فقط واترك الباقي فارغًا. الجرد يوضح كم استهلك الفرع فعليًا.',
  'Update today’s count': 'تحديث جرد اليوم', 'Save today’s count': 'حفظ جرد اليوم', 'Earlier counts': 'الجرد السابق', 'Items counted': 'الأصناف المجرودة',
  'items counted': 'أصناف مجرودة', 'item counted': 'صنف مجرود', '{n} item': 'صنف واحد',
  '{n} item counted': 'تم جرد صنف واحد', '{n} items counted': 'تم جرد {n} أصناف', 'Count saved': 'تم حفظ الجرد',
  'Record waste': 'تسجيل هدر', 'Save waste': 'حفظ الهدر', 'Waste recorded': 'تم تسجيل الهدر', 'No waste recorded.': 'لا يوجد هدر مسجل.', 'Photos': 'الصور', 'Add photo': 'إضافة صورة',
  'Spilled or dropped': 'انسكب أو سقط', 'Overcooked or badly prepared': 'تحضير خاطئ أو طهي زائد', 'Returned by a customer': 'أعاده العميل',
  'At most {n} photos': '{n} صور كحد أقصى', 'That file is not a photo': 'هذا الملف ليس صورة', 'That file is not a photo (JPEG or PNG)': 'هذا الملف ليس صورة (JPEG أو PNG)',
  'The photo is too large': 'الصورة كبيرة جدًا', '{n} photo(s) could not be saved': 'تعذر حفظ {n} صورة', 'Remove photo': 'إزالة الصورة',
  'Something damaged or missing? Add a photo so the warehouse can see it.': 'شيء تالف أو ناقص؟ أضف صورة ليراها المستودع.', 'Photos from the branch': 'صور من الفرع',
  'Photos can be added after receiving is confirmed': 'يمكن إضافة الصور بعد تأكيد الاستلام',
  'Coming to you': 'قادم إليك', 'Refuse': 'رفض', 'Send stock to another branch': 'إرسال مخزون إلى فرع آخر', 'To branch': 'إلى الفرع', 'e.g. Who is carrying it': 'مثال: من ينقله',
  'Send transfer': 'إرسال التحويل', 'From → To': 'من ← إلى', 'No transfers yet.': 'لا توجد تحويلات بعد.', 'On its way': 'في الطريق', 'Refused': 'مرفوض',
  'Refuse this transfer?': 'رفض هذا التحويل؟', 'Cancel this transfer?': 'إلغاء هذا التحويل؟', 'Cancel transfer': 'إلغاء التحويل', 'Marked as received': 'تم التحديد كمستلم',
  'Transfer refused': 'تم رفض التحويل', 'Transfer cancelled': 'تم إلغاء التحويل', 'Transfer sent': 'تم إرسال التحويل', 'the other branch must confirm it': 'يجب أن يؤكده الفرع الآخر',
  'Usage appears after two stock counts. Count today, count again later, and the system works out what was used in between.': 'يظهر الاستهلاك بعد جردين. اجرد اليوم ثم اجرد لاحقًا، وسيحسب النظام ما استُهلك بينهما.',
  'Opening count': 'جرد البداية', 'Closing count': 'جرد النهاية', 'Transfers in': 'تحويلات واردة', 'Transfers out': 'تحويلات صادرة', 'Used SAR': 'الاستهلاك (ريال)',
  'No item was counted in both counts.': 'لا يوجد صنف مجرود في الجردين.',
  'Used = opening count + received + transfers in − transfers out − waste − closing count.': 'الاستهلاك = جرد البداية + المستلم + التحويلات الواردة − التحويلات الصادرة − الهدر − جرد النهاية.',
  '{n} item(s) show a negative figure: a count or a receipt is probably wrong.': '{n} صنف يظهر برقم سالب: يُحتمل وجود خطأ في جرد أو استلام.', '{n} item(s) were not in the earlier count.': '{n} صنف لم يكن في الجرد السابق.',
  'What branches waste, use and pass to each other': 'ما تهدره الفروع وتستهلكه وتتبادله', 'Branch waste': 'هدر الفروع', 'Branch usage': 'استهلاك الفروع', 'Entries': 'القيود', 'By branch': 'حسب الفرع',
  'No waste recorded in this period.': 'لا يوجد هدر مسجل في هذه الفترة.', 'Up to the count of': 'حتى جرد يوم', 'Select a branch to see what it used between its last two stock counts.': 'اختر فرعًا لرؤية ما استهلكه بين آخر جردين.',
  'Stock that has expired or will soon': 'مخزون انتهت صلاحيته أو ستنتهي قريبًا', 'use or write it off first': 'استخدمه أو أتلفه أولًا', 'Write off stock': 'إتلاف مخزون',
  'Next {n} days': 'الأيام {n} القادمة', 'Time left': 'الوقت المتبقي', 'Quantity (estimated)': 'الكمية (تقديرية)', 'Nothing is expiring in this period.': 'لا شيء تنتهي صلاحيته في هذه الفترة.',
  'Quantities are an estimate: the system assumes the oldest stock leaves first. Enter an expiry date when receiving goods or recording production to see items here.': 'الكميات تقديرية: يفترض النظام أن الأقدم يخرج أولًا. أدخل تاريخ الانتهاء عند استلام البضاعة أو تسجيل الإنتاج لتظهر الأصناف هنا.',
  'Expiry date': 'تاريخ الانتهاء', 'Expiry date of what is produced (optional)': 'تاريخ انتهاء المنتَج (اختياري)', 'Expired or expiring this week': 'منتهي أو ينتهي هذا الأسبوع',
  'Today’s list ({n})': 'قائمة اليوم ({n})', 'Daily count': 'الجرد اليومي',
  'Only a branch can do this': 'الفرع فقط يمكنه ذلك', 'The date cannot be more than {n} days ago': 'لا يمكن أن يكون التاريخ قبل أكثر من {n} أيام', 'Count not found': 'الجرد غير موجود',
  'Enter the quantity wasted': 'أدخل الكمية المهدرة', 'Choose another branch': 'اختر فرعًا آخر', 'Transfer not found': 'التحويل غير موجود', 'This transfer is already closed': 'هذا التحويل مغلق',
  'Only the sending branch can cancel': 'الفرع المرسل فقط يمكنه الإلغاء', 'Only the receiving branch can confirm or refuse': 'الفرع المستلم فقط يمكنه التأكيد أو الرفض',
  'Choose a count that has an earlier count before it': 'اختر جردًا يسبقه جرد آخر', 'The expiry date is before the date received': 'تاريخ الانتهاء قبل تاريخ الاستلام',
  // ── category names (from the item list) ──
  'Frozen Items': 'المجمدات', 'Frozen': 'المجمدات', 'Dry Items & Cheese': 'المواد الجافة والأجبان', 'Beverages': 'المشروبات', 'Bags': 'الأكياس', 'Paper': 'الورقيات',
  'Paper Products': 'المنتجات الورقية', 'Packaging': 'التغليف', 'Canned / Packaging Items': 'المعلبات / مواد التغليف', 'Cleaning': 'مواد التنظيف',
  'Plastics & Gloves': 'البلاستيك والقفازات', 'Misc': 'متفرقات', 'Miscellaneous': 'متفرقات', 'Chicken': 'الدجاج', 'Burgers, Seafood & Prepared': 'البرجر والمأكولات البحرية والجاهزة',
  'Dips & Salads': 'الصوصات والسلطات', 'Flour': 'الدقيق', 'Staff Meals': 'وجبات الموظفين', 'Vegetables': 'الخضار', 'Raw Materials': 'المواد الخام',
};

// Patterns with a variable part (item names etc.)
const AR_RULES = [
  [/^From (.+)$/, (m) => `من ${m[1]}`],
  [/^Used SAR ([\d,.]+)$/, (m) => `الاستهلاك ${m[1]} ريال`],
  [/^Waste SAR ([\d,.]+)$/, (m) => `الهدر ${m[1]} ريال`],
  [/^SAR ([\d,.]+)$/, (m) => `${m[1]} ريال`],
  [/^Place this order with (.+)\?$/, (m) => `تأكيد هذا الطلب مع ${m[1]}؟`],
  [/^Confirm delivery from (.+)\?$/, (m) => `تأكيد التوريد من ${m[1]}؟`],
  [/^(Approve|Reject|Cancel|Close) (PO-\S+)\?$/, (m) => `${{ Approve: 'الموافقة على', Reject: 'رفض', Cancel: 'إلغاء', Close: 'إغلاق' }[m[1]]} ${m[2]}؟`],
  [/^(PO-\S+) sent for approval$/, (m) => `أُرسل ${m[1]} للموافقة`],
  [/^(PO-\S+) approved$/, (m) => `تم اعتماد ${m[1]}`],
  [/^Above SAR ([\d,.]+): the administrator must approve it$/, (m) => `فوق ${m[1]} ريال: يجب أن يوافق مدير النظام`],
  [/^Within SAR ([\d,.]+): approved as soon as you place it$/, (m) => `ضمن ${m[1]} ريال: يُعتمد فور تأكيده`],
  [/^Total SAR ([\d,.]+)$/, (m) => `الإجمالي ${m[1]} ريال`],
  [/^SAR ([\d,.]+) to (.+)\.$/, (m) => `${m[1]} ريال إلى ${m[2]}.`],
  [/^SAR ([\d,.]+) more than ordered$/, (m) => `${m[1]} ريال أكثر من المطلوب`],
  [/^(\d+) more than ordered$/, (m) => `${m[1]} أكثر من المطلوب`],
  [/^(\d+) above the order price$/, (m) => `${m[1]} فوق سعر الطلب`],
  [/^(\d+) units will be added to stock\.$/, (m) => `ستُضاف ${m[1]} وحدة إلى المخزون.`],
  [/^Compared with purchase order$/, () => 'مقارنة مع أمر الشراء'],
  [/^Enter a unit price for (\S+)$/, (m) => `أدخل سعر الوحدة لـ ${m[1]}`],
  [/^Deliver by (.+)$/, (m) => `التسليم قبل ${m[1]}`],
  [/^Sent to the supplier (.+)\.$/, (m) => `أُرسل إلى المورد ${m[1]}.`],
  [/^the total is above SAR ([\d,.]+)\.$/, (m) => `الإجمالي فوق ${m[1]} ريال.`],
  [/^send it to the supplier$/, () => 'أرسله إلى المورد'],
  [/^Ordering for this day closes (.+)$/, (m) => `يُغلق الطلب لهذا اليوم ${m[1]}`],
  [/^Reset password for (.+)\?$/, (m) => `إعادة تعيين كلمة مرور ${m[1]}؟`],
  [/^Edit (.+)$/, (m) => `تعديل ${m[1]}`],
  [/^Branch created \((.+)\)$/, (m) => `تم إنشاء الفرع (${m[1]})`],
  [/^(.+) is too long$/, (m) => `${look(m[1]) || m[1]} طويل جدًا`],
  [/^Welcome, (.+)\.$/, (m) => `مرحبًا، ${m[1]}.`],
  [/^(.+) \((optional|required)\)$/, (m) => { const v = look(m[1]); return v == null ? null : `${v} (${m[2] === 'optional' ? 'اختياري' : 'مطلوب'})`; }],
  [/^(.+) \(SAR\)$/, (m) => { const v = look(m[1]); return v == null ? null : `${v} (ريال)`; }],
  [/^(.+) \((CFO|Accounts|supervisor)\)$/, (m) => { const v = look(m[1]); return v == null ? null : `${v} (${look(m[2]) || m[2]})`; }],
  [/^— (none|None) —$/, () => '— لا يوجد —'],
  [/^Invoice (\S+)$/, (m) => `الفاتورة ${m[1]}`],
  [/^Done (\d.*)$/, (m) => `منجز ${m[1]}`],
  [/^Closed by (.+)$/, (m) => `أقفله ${look(m[1]) || m[1]}`],
  [/^job created (\d+) day\(s\) ahead$/, (m) => `يُنشأ العمل قبل ${m[1]} يوم`],
  [/^received (\d.*)$/, (m) => `استُلم ${m[1]}`],
  [/^(.+?)\s*[·—]$/, (m) => { const v = look(m[1]); return v == null ? null : `${v} ·`; }],
  [/^[·—]\s*(.+)$/, (m) => { const v = look(m[1]); return v == null ? null : `· ${v}`; }],
  [/^(.+?[.!?]) (.+)$/, (m) => { const a = look(m[1]), b = look(m[2]); return a == null && b == null ? null : `${a ?? m[1]} ${b ?? m[2]}`; }],
  [/^(.+) quantity$/, (m) => `كمية ${m[1]}`],
  [/^Reorder level for (.+)$/, (m) => `حد إعادة الطلب لـ ${m[1]}`],
  [/^Received with differences \((\d+) days\)$/, (m) => `مُستلم مع فروقات (${m[1]} يوم)`],
  [/^Done \((\d+) days\)$/, (m) => `منجز (${m[1]} يوم)`],
  [/^(\d+) to go\)$/, (m) => `${m[1]} متبقي)`],
  [/^New expiry of (.+)$/, (m) => `تاريخ الانتهاء الجديد لـ ${m[1]}`],
  [/^expires (.+)$/, (m) => `ينتهي ${m[1]}`],
  [/^Due (.+) — overdue$/, (m) => `مستحق ${m[1]} — متأخر`],
  [/^Accepted orders for (.+)$/, (m) => `الطلبات المقبولة ليوم ${m[1]}`],
  [/^Value of accepted quantities by branch (.+)$/, (m) => `قيمة الكميات المقبولة حسب الفرع ${m[1]}`],
];

const tCache = new Map();
function look(k) {
  if (Object.prototype.hasOwnProperty.call(AR, k)) return AR[k];
  const nums = [];
  const tpl = k.replace(/\d+(?:[.,]\d+)*/g, (m) => { nums.push(m); return '{n}'; });
  if (nums.length && Object.prototype.hasOwnProperty.call(AR, tpl)) { let i = 0; return AR[tpl].replace(/\{n\}/g, () => nums[i++] ?? ''); }
  for (const [re, fn] of AR_RULES) { const m = k.match(re); if (m) return fn(m); }
  const em = k.match(/^([^\sA-Za-z0-9"'(+#…]+)\s+(.+)$/); // emoji / symbol prefix
  if (em) { const v = look(em[2]); if (v != null) return em[1] + ' ' + v; }
  for (const sep of [' — ', ' · ', ': ', ' – ']) {
    if (!k.includes(sep)) continue;
    const parts = k.split(sep);
    const out = parts.map((p) => look(p.trim()) ?? p);
    if (out.some((o, i) => o !== parts[i])) return out.join(sep);
  }
  const pu = k.match(/^(.*?)([.:…?!,]+)$/);
  if (pu && pu[1]) { const v = look(pu[1]); if (v != null) return v + pu[2]; }
  return null;
}
function tr(s) {
  if (LANG !== 'ar' || s == null) return s;
  const raw = String(s);
  const k = raw.replace(/\s+/g, ' ').trim();
  if (!k || !/[A-Za-z]/.test(k)) return raw;
  if (!tCache.has(k)) tCache.set(k, look(k));
  const v = tCache.get(k);
  if (v == null) return raw;
  return raw.match(/^\s*/)[0] + v + raw.match(/\s*$/)[0];
}

const SKIP = 'script,style,textarea,.code,.iban,[data-noi18n]';
const ATTRS = ['placeholder', 'title', 'aria-label'];
function translateNode(root) {
  if (root.nodeType === 3) {
    const p = root.parentElement;
    if (p && !p.closest(SKIP)) { const v = tr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; }
    return;
  }
  if (root.nodeType !== 1 || root.closest(SKIP)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode; if (!n.parentElement.closest(SKIP)) { const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } }
  for (const el of [root, ...root.querySelectorAll('[placeholder],[title],[aria-label],input[type=button],input[type=submit]')]) {
    for (const a of ATTRS) { const o = el.getAttribute && el.getAttribute(a); if (o) { const v = tr(o); if (v !== o) el.setAttribute(a, v); } }
    if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit')) el.value = tr(el.value);
  }
}

// Returns true when the page reloads into the new language. If the browser blocks site storage the
// choice cannot survive a reload, so the page stays as it is (reloading would loop forever).
async function setLang(lang, save = true) {
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* storage blocked */ }
  if (save) { try { await fetch('/api/me/lang', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang }) }); } catch { /* not signed in */ } }
  if (getLang() !== lang) {
    if (save && typeof toast === 'function') toast('This browser blocks saved settings, so the language cannot be switched here.', true);
    return false;
  }
  location.reload();
  return true;
}
const langSwitch = () => `<button type="button" class="lang-btn" data-lang-switch data-noi18n>${LANG === 'ar' ? 'English' : 'العربية'}</button>`;
document.addEventListener('click', (e) => { if (e.target.closest('[data-lang-switch]')) setLang(LANG === 'ar' ? 'en' : 'ar'); });

if (LANG === 'ar') {
  document.documentElement.lang = 'ar';
  document.documentElement.dir = 'rtl';
  document.title = 'نظام سبايسي ميل للمستودعات';
  const start = () => {
    translateNode(document.body);
    new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'characterData') translateNode(m.target);
        else if (m.type === 'attributes') { const o = m.target.getAttribute(m.attributeName); const v = tr(o); if (o && v !== o) m.target.setAttribute(m.attributeName, v); }
        else m.addedNodes.forEach(translateNode);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
}
