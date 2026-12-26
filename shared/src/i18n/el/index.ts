// Greek. Keys are the English texts used in the app; every key must be translated (npm run i18n:check).
export const el: Record<string, string> = {
  'Opening hours': 'Ώρες λειτουργίας',
  'View opening hours': 'Προβολή ωρών λειτουργίας',
  'Set the days and hours your gym is open. Classes must fit inside this schedule.':
    'Ορίστε τις ημέρες και ώρες λειτουργίας του γυμναστηρίου. Τα μαθήματα πρέπει να γίνονται εντός αυτού του ωραρίου.',
  'Mon-Sun 06:00-23:00': 'Δευ-Κυρ 06:00-23:00',
  'No gym photos yet.': 'Δεν υπάρχουν ακόμη φωτογραφίες του γυμναστηρίου.',
  'Map preview needs a location pin.': 'Η προεπισκόπηση χάρτη χρειάζεται σήμανση τοποθεσίας.',
  'Set a pin for map preview': 'Ορίστε σημείο για την προεπισκόπηση χάρτη',
  'Photos, opening hours and locations': 'Φωτογραφίες, ώρες λειτουργίας και τοποθεσίες',
  'Classes must fit the gym opening hours.':
    'Τα μαθήματα πρέπει να γίνονται εντός των ωρών λειτουργίας.',
  'Opening hours saved.': 'Οι ώρες λειτουργίας αποθηκεύτηκαν.',
  'Times are shown in {{timezone}}.': 'Οι ώρες εμφανίζονται στη ζώνη {{timezone}}.',
  'Opens on {{day}}': 'Ανοίγει την {{day}}',
  'Closes on {{day}}': 'Κλείνει την {{day}}',
  'Save opening hours': 'Αποθήκευση ωρών λειτουργίας',
  'Photo unavailable. Tap to retry.': 'Η φωτογραφία δεν είναι διαθέσιμη. Πατήστε για επανάληψη.',
  'Enter a valid time.': 'Εισαγάγετε έγκυρη ώρα.',
  'Set all seven days.': 'Ορίστε και τις επτά ημέρες.',
  'Set each weekday once.': 'Ορίστε κάθε ημέρα μία φορά.',
  'Keep at least one day open.': 'Κρατήστε τουλάχιστον μία ημέρα ανοιχτή.',
  'Stored gym opening hours are invalid.': 'Οι αποθηκευμένες ώρες λειτουργίας δεν είναι έγκυρες.',
  'An active class falls outside the new opening hours. Update or hide classes first.':
    'Ένα ενεργό μάθημα είναι εκτός του νέου ωραρίου. Αλλάξτε ή αποκρύψτε πρώτα τα μαθήματα.',
  'Class must take place during opening hours on every selected day.':
    'Το μάθημα πρέπει να γίνεται εντός ωραρίου σε κάθε επιλεγμένη ημέρα.',
  'The gym is closed today.': 'Το γυμναστήριο είναι κλειστό σήμερα.',
  'Times per week': 'Φορές την εβδομάδα',
  'Choose weekly visits': 'Επιλέξτε εβδομαδιαίες επισκέψεις',
  'Membership period': 'Διάρκεια συνδρομής',
  'Choose a period': 'Επιλέξτε διάρκεια',
  'Add plan': 'Προσθήκη προγράμματος',
  'Add an extra plan': 'Προσθήκη επιπλέον προγράμματος',
  'Optional discount': 'Προαιρετική έκπτωση',
  'Create time-limited packages for selected plans with their own prices and included perks.':
    'Δημιουργήστε πακέτα περιορισμένης διάρκειας για επιλεγμένα προγράμματα με δικές τους τιμές και παροχές.',
  'Set your own package price; it can be above or below the regular price. Discounts are optional.':
    'Ορίστε τη δική σας τιμή πακέτου· μπορεί να είναι υψηλότερη ή χαμηλότερη από την κανονική τιμή. Οι εκπτώσεις είναι προαιρετικές.',
  'Gym details': 'Στοιχεία γυμναστηρίου',
  'Photos, notes and locations for your gym.':
    'Φωτογραφίες, σημειώσεις και τοποθεσίες του γυμναστηρίου σας.',
  'No photos or notes yet.': 'Δεν υπάρχουν ακόμη φωτογραφίες ή σημειώσεις.',
  Amethyst: 'Αμέθυστος',
  'Choose a perk icon.': 'Επιλέξτε εικονίδιο παροχής.',
  'Choose one icon for each included perk.': 'Επιλέξτε ένα εικονίδιο για κάθε παροχή.',
  Drinks: 'Ποτά',
  Emerald: 'Σμαράγδι',
  General: 'Γενικό',
  'Icon for perk {{number}}': 'Εικονίδιο παροχής {{number}}',
  Included: 'Περιλαμβάνεται',
  Ruby: 'Ρουμπίνι',
  Sapphire: 'Ζαφείρι',
  Silver: 'Ασήμι',
  'Stored offer icons are invalid.': 'Τα αποθηκευμένα εικονίδια προσφοράς δεν είναι έγκυρα.',
  Wellness: 'Ευεξία',
  'Base {{price}}': 'Βασικό {{price}}',
  'Choose {{name}}': 'Επιλογή {{name}}',
  'Package price ({{currency}})': 'Τιμή πακέτου ({{currency}})',
  'Offer is required.': 'Απαιτείται προσφορά.',
  'Offer not found or no longer available for this plan.':
    'Η προσφορά δεν βρέθηκε ή δεν είναι πλέον διαθέσιμη για αυτό το πρόγραμμα.',
  'Offer price must be greater than 0.': 'Η τιμή της προσφοράς πρέπει να είναι μεγαλύτερη από 0.',
  'Subscribe to {{name}}': 'Εγγραφή στο {{name}}',
  'The package price has changed. Please start the payment again.':
    'Η τιμή του πακέτου άλλαξε. Ξεκινήστε ξανά την πληρωμή.',
  '{{name}} package · {{price}} · valid until {{date}}.':
    'Πακέτο {{name}} · {{price}} · ισχύει έως {{date}}.',
  'Create an optional package for these plans. Set a custom price for its perks; the standard plan stays available.':
    'Δημιουργήστε προαιρετικό πακέτο για αυτά τα προγράμματα. Ορίστε προσαρμοσμένη τιμή για τις παροχές του· το βασικό πρόγραμμα παραμένει διαθέσιμο.',
  'Subscribe: {{plan}}, {{price}}': 'Εγγραφή: {{plan}}, {{price}}',
  'Review membership': 'Προβολή συνδρομής',
  'Review the client profile and memberships.':
    'Δείτε το προφίλ του πελάτη και τις συνδρομές του.',
  'Active membership': 'Ενεργή συνδρομή',
  'All clients': 'Όλοι οι πελάτες',
  Directory: 'Κατάλογος μελών',
  Memberships: 'Συνδρομές',
  Pricing: 'Τιμές',
  'Filter by membership': 'Φίλτρο ανά συνδρομή',
  'Your credit does not cover this plan and your gym does not take card payments. Ask the gym counter to add credit or to take your payment in cash.':
    'Η πίστωσή σου δεν καλύπτει αυτό το πλάνο και το γυμναστήριό σου δεν δέχεται πληρωμές με κάρτα. Ζήτα από τη ρεσεψιόν να προσθέσει πίστωση ή να δεχτεί την πληρωμή σε μετρητά.',
  Button: 'Κουμπί',
  'Choose a colour combination.': 'Επίλεξε έναν συνδυασμό χρωμάτων.',
  'Choose the colours of your gym’s app for your team and your members, on the web and on the phone. Dark and light theme both stay, with your colours.':
    'Επίλεξε τα χρώματα της εφαρμογής του γυμναστηρίου σου για την ομάδα και τα μέλη σου, στο web και στο κινητό. Το σκούρο και το ανοιχτό θέμα παραμένουν, με τα χρώματά σου.',
  'Colour combinations': 'Συνδυασμοί χρωμάτων',
  Colours: 'Χρώματα',
  'Colours can be changed once your plan includes your own domain.':
    'Τα χρώματα αλλάζουν όταν το πλάνο σου περιλαμβάνει δικό σου domain.',
  'Colours saved.': 'Τα χρώματα αποθηκεύτηκαν.',
  Crimson: 'Βυσσινί',
  Default: 'Προεπιλογή',
  Forest: 'Δάσος',
  Gold: 'Χρυσό',
  Link: 'Σύνδεσμος',
  Monochrome: 'Μονόχρωμο',
  Ocean: 'Ωκεανός',
  Royal: 'Βασιλικό',
  Sunset: 'Ηλιοβασίλεμα',
  'Your own colours come with your own domain. Try the combinations below; to save one, ask the platform to add the custom domain add-on to your plan.':
    'Τα δικά σου χρώματα έρχονται με το δικό σου domain. Δοκίμασε τους συνδυασμούς παρακάτω· για να αποθηκεύσεις έναν, ζήτα από την πλατφόρμα να προσθέσει το πρόσθετο δικού domain στο πλάνο σου.',
  'First payment: {{amount}} (setup fee {{fee}} included). Locations: {{locations}}.':
    'Πρώτη πληρωμή: {{amount}} (περιλαμβάνει το τέλος εγκατάστασης {{fee}}). Τοποθεσίες: {{locations}}.',
  'Use letters or numbers in the gym name to get your own domain.':
    'Χρησιμοποίησε γράμματα ή αριθμούς στο όνομα του γυμναστηρίου για να αποκτήσεις δικό σου domain.',
  'Choose a plan to add your own domain.':
    'Επίλεξε ένα πλάνο για να προσθέσεις δικό σου domain.',
  'Next payment': 'Επόμενη πληρωμή',
  'No plan has been set up for your gym yet.':
    'Δεν έχει οριστεί ακόμη πλάνο για το γυμναστήριό σου.',
  None: 'Κανένα',
  'Not included': 'Δεν περιλαμβάνεται',
  'Not paid yet': 'Δεν έχει πληρωθεί ακόμη',
  'Not set yet': 'Δεν έχει οριστεί ακόμη',
  'Nothing to pay': 'Τίποτα προς πληρωμή',
  'One-time setup fee': 'Εφάπαξ τέλος εγκατάστασης',
  'Own domain': 'Δικό σου domain',
  'Own domain add-on ({{cycle}})': 'Πρόσθετο δικού σου domain ({{cycle}})',
  Paid: 'Πληρωμένο',
  'Plan and billing': 'Πλάνο και χρεώσεις',
  'Plan price ({{cycle}})': 'Τιμή πλάνου ({{cycle}})',
  'Platform address': 'Διεύθυνση στην πλατφόρμα',
  'Recent payments': 'Πρόσφατες πληρωμές',
  'That subdomain or domain is already in use.':
    'Αυτό το subdomain ή domain χρησιμοποιείται ήδη.',
  "This plan is in a different currency than your country's.":
    'Αυτό το πλάνο είναι σε διαφορετικό νόμισμα από αυτό της χώρας σου.',
  'Want your own domain, like yourgym.com? Ask the platform to add the custom domain add-on to your plan. Members can keep using your platform address.':
    'Θέλεις δικό σου domain, όπως yourgym.com; Ζήτα από την πλατφόρμα να προσθέσει το πρόσθετο δικού domain στο πλάνο σου. Τα μέλη μπορούν να συνεχίσουν να χρησιμοποιούν τη διεύθυνσή σου στην πλατφόρμα.',
  'What your gym pays the platform for hosting, and the address it is reached at.':
    'Τι πληρώνει το γυμναστήριό σου στην πλατφόρμα για το hosting και η διεύθυνση στην οποία βρίσκεται.',
  'Where your members find you': 'Πού σε βρίσκουν τα μέλη σου',
  'Your plan includes your own domain. Tell the platform which domain you want and the DNS records will appear here.':
    'Το πλάνο σου περιλαμβάνει δικό σου domain. Πες στην πλατφόρμα ποιο domain θέλεις και οι εγγραφές DNS θα εμφανιστούν εδώ.',
  'includes setup fee': 'περιλαμβάνει το τέλος εγκατάστασης',
  plans: 'πλάνα',
  '{{used}} / {{limit}} locations': '{{used}} / {{limit}} τοποθεσίες',
  '+ {{amount}} custom domain': '+ {{amount}} προσαρμοσμένο domain',
  '+ {{amount}} setup fee (unpaid)':
    '+ {{amount}} τέλος εγκατάστασης (απλήρωτο)',
  '1. CNAME record: point the domain to':
    '1. Εγγραφή CNAME: κατεύθυνε το domain στο',
  '2. TXT record at {{name}}': '2. Εγγραφή TXT στο {{name}}',
  'A gym still unpaid after the grace period is closed.':
    'Ένα γυμναστήριο που δεν έχει πληρώσει μετά την περίοδο χάριτος κλείνει.',
  'A plan only fits gyms that bill in this currency.':
    'Ένα πλάνο ταιριάζει μόνο σε γυμναστήρια που χρεώνονται σε αυτό το νόμισμα.',
  "Add the custom domain add-on to the gym's subscription first.":
    'Πρόσθεσε πρώτα το πρόσθετο προσαρμοσμένου domain στη συνδρομή του γυμναστηρίου.',
  'Add-on price per billing period': 'Τιμή του πρόσθετου ανά περίοδο χρέωσης',
  'Changes apply to new subscriptions. Gyms already on this plan keep their terms.':
    'Οι αλλαγές ισχύουν για νέες συνδρομές. Τα γυμναστήρια που είναι ήδη σε αυτό το πλάνο κρατούν τους όρους τους.',
  'Charged on top when the gym uses its own domain.':
    'Χρεώνεται επιπλέον όταν το γυμναστήριο χρησιμοποιεί δικό του domain.',
  'Check DNS now': 'Έλεγχος DNS τώρα',
  'Choose a plan.': 'Επίλεξε πλάνο.',
  'Choose the currency.': 'Επίλεξε το νόμισμα.',
  'Close gyms with unpaid subscriptions?':
    'Να κλείσουν τα γυμναστήρια με απλήρωτη συνδρομή;',
  'Close unpaid gyms': 'Κλείσιμο απλήρωτων γυμναστηρίων',
  'Closed: unpaid': 'Κλειστό: απλήρωτο',
  'Create Plan': 'Δημιουργία πλάνου',
  'Create plan': 'Δημιουργία πλάνου',
  'Create the tiers you want to sell to gyms.':
    'Δημιούργησε τα επίπεδα που θέλεις να πουλάς στα γυμναστήρια.',
  'Custom deal': 'Προσαρμοσμένη συμφωνία',
  'Custom domain / month': 'Προσαρμοσμένο domain / μήνα',
  'Custom domain add-on (per month)':
    'Πρόσθετο προσαρμοσμένου domain (ανά μήνα)',
  'Custom domain add-on (the gym uses its own domain)':
    'Πρόσθετο προσαρμοσμένου domain (το γυμναστήριο χρησιμοποιεί δικό του domain)',
  'DNS changes can take a few hours. The domain serves the gym once the TXT record is found.':
    'Οι αλλαγές DNS μπορεί να πάρουν μερικές ώρες. Το domain εξυπηρετεί το γυμναστήριο μόλις βρεθεί η εγγραφή TXT.',
  'DNS records for {{domain}}': 'Εγγραφές DNS για {{domain}}',
  'Domain verified.': 'Το domain επαληθεύτηκε.',
  'Edit Plan': 'Επεξεργασία πλάνου',
  'First payment due': 'Λήξη πρώτης πληρωμής',
  'Gyms that are still unpaid after the grace period are closed until they pay. Their data is kept. This also runs on its own in production.':
    'Τα γυμναστήρια που παραμένουν απλήρωτα μετά την περίοδο χάριτος κλείνουν μέχρι να πληρώσουν. Τα δεδομένα τους διατηρούνται. Αυτό εκτελείται και αυτόματα στην παραγωγή.',
  'It includes the one-time setup fee of {{fee}}.':
    'Περιλαμβάνει το εφάπαξ τέλος εγκατάστασης {{fee}}.',
  'Leave empty for no limit.': 'Άφησέ το κενό για κανένα όριο.',
  'Leave empty to set it later.': 'Άφησέ το κενό για να το ορίσεις αργότερα.',
  Limits: 'Όρια',
  'Location limit': 'Όριο τοποθεσιών',
  'Monthly price': 'Μηνιαία τιμή',
  'Next payment: {{amount}}': 'Επόμενη πληρωμή: {{amount}}',
  'No custom domain': 'Χωρίς προσαρμοσμένο domain',
  'No plan yet': 'Κανένα πλάνο ακόμη',
  'No plans yet': 'Δεν υπάρχουν πλάνα ακόμη',
  'One time, charged with the first payment.':
    'Εφάπαξ, χρεώνεται με την πρώτη πληρωμή.',
  'Pick a plan to fill in its prices and limits, or set a custom deal.':
    'Επίλεξε πλάνο για να συμπληρωθούν οι τιμές και τα όριά του, ή όρισε προσαρμοσμένη συμφωνία.',
  'Pick a plan to start the subscription now, with its setup fee and limits. Or leave it and subscribe the gym later.':
    'Επίλεξε πλάνο για να ξεκινήσει η συνδρομή τώρα, με το τέλος εγκατάστασης και τα όριά του. Ή άφησέ το και κάνε συνδρομητή το γυμναστήριο αργότερα.',
  'Plan not found.': 'Το πλάνο δεν βρέθηκε.',
  'Plan status updated.': 'Η κατάσταση του πλάνου ενημερώθηκε.',
  Plans: 'Πλάνα',
  'Platform plan': 'Πλάνο πλατφόρμας',
  'Powered by HealthFIT': 'Με την υποστήριξη του HealthFIT',
  'Save, then publish the DNS records shown below.':
    'Αποθήκευσε και μετά δημοσίευσε τις εγγραφές DNS που εμφανίζονται παρακάτω.',
  'Search by plan name': 'Αναζήτηση με όνομα πλάνου',
  'Setup fee': 'Τέλος εγκατάστασης',
  'Sign in to see your membership, check-ins and balance.':
    'Συνδέσου για να δεις τη συνδρομή, τις εισόδους και το υπόλοιπό σου.',
  'The first payment is due on this date. A gym still unpaid after the grace period is closed.':
    'Η πρώτη πληρωμή λήγει αυτή την ημερομηνία. Ένα γυμναστήριο που παραμένει απλήρωτο μετά την περίοδο χάριτος κλείνει.',
  'The limit is too high.': 'Το όριο είναι πολύ υψηλό.',
  'The limit must be at least 1.': 'Το όριο πρέπει να είναι τουλάχιστον 1.',
  'The setup fee was already paid.': 'Το τέλος εγκατάστασης έχει ήδη πληρωθεί.',
  'The tiers you sell to gyms. Price them above your hosting, support and payment costs.':
    'Τα επίπεδα που πουλάς στα γυμναστήρια. Τιμολόγησέ τα πάνω από το κόστος hosting, υποστήριξης και πληρωμών.',
  'This gym has no custom domain.':
    'Αυτό το γυμναστήριο δεν έχει προσαρμοσμένο domain.',
  'This gym has reached the location limit of its plan.':
    'Αυτό το γυμναστήριο έφτασε το όριο τοποθεσιών του πλάνου του.',
  "This plan is in a different currency than the gym's.":
    'Αυτό το πλάνο είναι σε διαφορετικό νόμισμα από αυτό του γυμναστηρίου.',
  'This subdomain is reserved.': 'Αυτό το subdomain είναι δεσμευμένο.',
  'Unpaid gyms were closed.': 'Τα απλήρωτα γυμναστήρια έκλεισαν.',
  'Update plan': 'Ενημέρωση πλάνου',
  Usage: 'Χρήση',
  'Use 3 to 63 characters, starting and ending with a letter or number.':
    'Χρησιμοποίησε 3 έως 63 χαρακτήρες, ξεκινώντας και τελειώνοντας με γράμμα ή αριθμό.',
  'Use the subdomain field for addresses on the platform domain.':
    'Χρησιμοποίησε το πεδίο subdomain για διευθύνσεις στο domain της πλατφόρμας.',
  Verified: 'Επαληθευμένο',
  'Waiting for DNS': 'Αναμονή για DNS',
  'We could not find the DNS record yet. Changes can take a few hours to appear; try again later.':
    'Δεν βρέθηκε ακόμη η εγγραφή DNS. Οι αλλαγές μπορεί να πάρουν μερικές ώρες· δοκίμασε ξανά αργότερα.',
  'Welcome to {{gym}}': 'Καλώς ήρθες στο {{gym}}',
  'Yearly price': 'Ετήσια τιμή',
  'incl. {{amount}} setup fee': 'συμπ. {{amount}} τέλος εγκατάστασης',
  '& revenue': '& έσοδα',
  '& lockers': '& ντουλάπια',
  '(tap to fill it in).': '(πατήστε για συμπλήρωση).',
  '+ Add frequency': '+ Προσθήκη συχνότητας',
  '+1 visit vs last week': '+1 επίσκεψη σε σχέση με την προηγούμενη εβδομάδα',
  '+{{n}} visits vs last week':
    '+{{n}} επισκέψεις σε σχέση με την προηγούμενη εβδομάδα',
  '1 day': '1 ημέρα',
  '1 day left': 'Απομένει 1 ημέρα',
  '1 month': '1 μήνας',
  '1 visit': '1 επίσκεψη',
  '12 months': '12 μήνες',
  '3 Months': '3 μήνες',
  '3 digits.': '3 ψηφία.',
  '3 months': '3 μήνες',
  '6 Months': '6 μήνες',
  '6 months': '6 μήνες',
  '@ {{weight}}kg': '@ {{weight}} kg',
  'A class repeats every week on the days you choose.':
    'Ένα μάθημα επαναλαμβάνεται κάθε εβδομάδα τις ημέρες που επιλέγετε.',
  'A client with this email already exists.':
    'Υπάρχει ήδη πελάτης με αυτό το email.',
  'A note can have at most 160 characters.':
    'Μια σημείωση μπορεί να έχει το πολύ 160 χαρακτήρες.',
  'A program needs one training day per weekly session.':
    'Ένα πρόγραμμα χρειάζεται μία ημέρα προπόνησης για κάθε εβδομαδιαία συνεδρία.',
  'A week has 7 days.': 'Η εβδομάδα έχει 7 ημέρες.',
  'Abs & core, Aerobics, Personal training...':
    'Κοιλιακοί & κορμός, Αεροβική, Προσωπική προπόνηση...',
  'Abs, Aerobics, Zumba...': 'Κοιλιακοί, Αεροβική, Zumba...',
  Account: 'Λογαριασμός',
  'Across all gyms': 'Σε όλα τα γυμναστήρια',
  Actions: 'Ενέργειες',
  Activate: 'Ενεργοποίηση',
  Active: 'Ενεργό',
  'Active memberships': 'Ενεργές συνδρομές',
  'Active subscriptions': 'Ενεργές συνδρομές',
  'Add Class': 'Προσθήκη μαθήματος',
  'Add Closure': 'Προσθήκη κλεισίματος',
  'Add Staff Member': 'Προσθήκη μέλους προσωπικού',
  'Add a weekly frequency': 'Προσθήκη εβδομαδιαίας συχνότητας',
  'Add abs, aerobics or any class and choose the days and time.':
    'Προσθέστε κοιλιακούς, αεροβική ή οποιοδήποτε μάθημα και επιλέξτε ημέρες και ώρα.',
  'Add class': 'Προσθήκη μαθήματος',
  'Add closure': 'Προσθήκη κλεισίματος',
  'Add dates when the gym is closed.':
    'Προσθέστε τις ημερομηνίες που το γυμναστήριο είναι κλειστό.',
  'Add exercise': 'Προσθήκη άσκησης',
  'Add extra': 'Προσθήκη έξτρα',
  'Add funds with your Visa or Mastercard.':
    'Προσθέστε χρήματα με τη Visa ή τη Mastercard σας.',
  'Add gym': 'Προσθήκη γυμναστηρίου',
  'Add note': 'Προσθήκη σημείωσης',
  'Add something your members can buy.':
    'Προσθέστε κάτι που μπορούν να αγοράσουν τα μέλη σας.',
  'Add staff member': 'Προσθήκη μέλους προσωπικού',
  'Add the places where your members can train.':
    'Προσθέστε τα μέρη όπου μπορούν να προπονηθούν τα μέλη σας.',
  'Add to balance': 'Προσθήκη στο υπόλοιπο',
  'Add your trainers and instructors to assign them to classes.':
    'Προσθέστε τους προπονητές και τους εκπαιδευτές σας για να τους αναθέσετε σε μαθήματα.',
  Adding: 'Προσθήκη',
  Address: 'Διεύθυνση',
  'Address is required.': 'Η διεύθυνση είναι υποχρεωτική.',
  'Adjust the search or filters, or create a gym.':
    'Προσαρμόστε την αναζήτηση ή τα φίλτρα ή δημιουργήστε ένα γυμναστήριο.',
  Admin: 'Διαχειριστής',
  Admins: 'Διαχειριστές',
  Advanced: 'Προχωρημένος',
  Albania: 'Αλβανία',
  All: 'Όλα',
  'All memberships': 'Όλες οι συνδρομές',
  'All statuses': 'Όλες οι καταστάσεις',
  'All time': 'Όλο το διάστημα',
  Amount: 'Ποσό',
  'Amount ({{currency}})': 'Ποσό ({{currency}})',
  'Amount must be a number.': 'Το ποσό πρέπει να είναι αριθμός.',
  'Amount must be greater than zero.':
    'Το ποσό πρέπει να είναι μεγαλύτερο από το μηδέν.',
  'Amounts match money in and money out alike.':
    'Τα ποσά ισχύουν εξίσου για εισπράξεις και πληρωμές.',
  'An account with this email already exists.':
    'Υπάρχει ήδη λογαριασμός με αυτό το email.',
  'Another plan you buy now starts on {{date}}, right after your last one ends.':
    'Ένα άλλο πακέτο που θα αγοράσετε τώρα ξεκινά στις {{date}}, αμέσως μετά τη λήξη του προηγούμενου.',
  Any: 'Οποιοδήποτε',
  'As printed on the card': 'Όπως αναγράφεται στην κάρτα',
  'Assign Membership': 'Ανάθεση συνδρομής',
  'Assign a plan to one of your clients.':
    'Αναθέστε ένα πακέτο σε έναν από τους πελάτες σας.',
  'Assign membership': 'Ανάθεση συνδρομής',
  'Assigned Gym': 'Ανατεθειμένο γυμναστήριο',
  'Assigned gym is required.': 'Το ανατεθειμένο γυμναστήριο είναι υποχρεωτικό.',
  'At least 1 session per week is required.':
    'Απαιτείται τουλάχιστον 1 συνεδρία την εβδομάδα.',
  'At least one location must stay active.':
    'Τουλάχιστον μία τοποθεσία πρέπει να παραμείνει ενεργή.',
  Attendance: 'Παρουσίες',
  'Attendance history': 'Ιστορικό παρουσιών',
  'Authentication required.': 'Απαιτείται σύνδεση.',
  'Available balance': 'Διαθέσιμο υπόλοιπο',
  Balance: 'Υπόλοιπο',
  'Bank Transfer': 'Τραπεζική μεταφορά',
  'Bank transfer (already received)': 'Τραπεζική μεταφορά (έχει ήδη ληφθεί)',
  Beginner: 'Αρχάριος',
  'Bench press': 'Πρέσα πάγκου',
  'Biceps curl': 'Κάμψη δικεφάλων',
  Billing: 'Χρέωση',
  Billings: 'Χρεώσεις',
  'Block sign-in and check-in. Memberships are not changed.':
    'Αποκλεισμός σύνδεσης και check-in. Οι συνδρομές δεν αλλάζουν.',
  'Business Hours': 'Ώρες λειτουργίας',
  'Business hours are required.': 'Οι ώρες λειτουργίας είναι υποχρεωτικές.',
  Buy: 'Αγορά',
  'Camera access was denied or unavailable.':
    'Η πρόσβαση στην κάμερα απορρίφθηκε ή δεν είναι διαθέσιμη.',
  'Camera scan': 'Σάρωση με κάμερα',
  Cancel: 'Ακύρωση',
  'Cancel membership': 'Ακύρωση συνδρομής',
  'Cancel subscription': 'Ακύρωση συνδρομής',
  'Cancel this membership?': 'Ακύρωση αυτής της συνδρομής;',
  'Cancel this subscription?': 'Ακύρωση αυτής της συνδρομής;',
  Cancelled: 'Ακυρώθηκε',
  Card: 'Κάρτα',
  'Card details': 'Στοιχεία κάρτας',
  'Card number': 'Αριθμός κάρτας',
  'Card payments need to be verified first.':
    'Οι πληρωμές με κάρτα πρέπει πρώτα να επαληθευτούν.',
  Cash: 'Μετρητά',
  'Cash deposits are made at the gym counter.':
    'Οι καταθέσεις μετρητών γίνονται στο ταμείο του γυμναστηρίου.',
  Category: 'Κατηγορία',
  'Change password': 'Αλλαγή κωδικού',
  'Change {{label}}': 'Αλλαγή: {{label}}',
  'Charged now.': 'Χρεώνεται τώρα.',
  'Check the card number.': 'Ελέγξτε τον αριθμό της κάρτας.',
  'Check-in code': 'Κωδικός check-in',
  'Check-in failed.': 'Το check-in απέτυχε.',
  'Check-in pass': 'Πάσο check-in',
  'Check-in recorded.': 'Το check-in καταγράφηκε.',
  'Check-ins': 'Check-in',
  'Check-ins (24h)': 'Check-in (24ω)',
  'Check-ins are blocked on these dates.':
    'Τα check-in είναι αποκλεισμένα αυτές τις ημερομηνίες.',
  'Check-ins today': 'Check-in σήμερα',
  'Checked in at {{time}}': 'Check-in στις {{time}}',
  'Checked in at {{time}} - {{location}}':
    'Check-in στις {{time}} - {{location}}',
  'Checked in recently': 'Πρόσφατο check-in',
  'Checked in your browser. Only the card brand and last 4 digits are sent; this demo does not charge a real card.':
    'Ελέγχεται στο πρόγραμμα περιήγησής σας. Αποστέλλονται μόνο η μάρκα της κάρτας και τα τελευταία 4 ψηφία· αυτό το demo δεν χρεώνει πραγματική κάρτα.',
  'Checking in at': 'Check-in στο',
  'Choose a membership': 'Επιλέξτε συνδρομή',
  'Choose an image to upload.': 'Επιλέξτε μια εικόνα για μεταφόρτωση.',
  'Choose one of the gym locations.':
    'Επιλέξτε μία από τις τοποθεσίες του γυμναστηρίου.',
  'Choose the country.': 'Επιλέξτε τη χώρα.',
  'Choose the gym location for this check-in.':
    'Επιλέξτε την τοποθεσία του γυμναστηρίου για αυτό το check-in.',
  Class: 'Μάθημα',
  'Class created.': 'Το μάθημα δημιουργήθηκε.',
  'Class deleted.': 'Το μάθημα διαγράφηκε.',
  'Class name is required.': 'Το όνομα του μαθήματος είναι υποχρεωτικό.',
  'Class not found.': 'Το μάθημα δεν βρέθηκε.',
  'Class updated.': 'Το μάθημα ενημερώθηκε.',
  'Class visibility updated.': 'Η ορατότητα του μαθήματος ενημερώθηκε.',
  Classes: 'Μαθήματα',
  'Classes your gym offers every week, with the time and instructor.':
    'Μαθήματα που προσφέρει το γυμναστήριό σας κάθε εβδομάδα, με ώρα και εκπαιδευτή.',
  Clear: 'Καθαρισμός',
  'Clear search': 'Καθαρισμός αναζήτησης',
  "Click the map or drag the pin to the gym's entrance.":
    'Κάντε κλικ στον χάρτη ή σύρετε την καρφίτσα στην είσοδο του γυμναστηρίου.',
  Client: 'Πελάτης',
  'Client Balance': 'Υπόλοιπο πελάτη',
  'Client balance': 'Υπόλοιπο πελάτη',
  'Client balance is insufficient for this purchase.':
    'Το υπόλοιπο του πελάτη δεν επαρκεί για αυτή την αγορά.',
  'Client balance is insufficient to cover this membership.':
    'Το υπόλοιπο του πελάτη δεν επαρκεί για αυτή τη συνδρομή.',
  'Client created.': 'Ο πελάτης δημιουργήθηκε.',
  'Client details': 'Στοιχεία πελάτη',
  'Client is required.': 'Ο πελάτης είναι υποχρεωτικός.',
  'Client not found or inactive.': 'Ο πελάτης δεν βρέθηκε ή είναι ανενεργός.',
  'Client not found.': 'Ο πελάτης δεν βρέθηκε.',
  'Client profile not found.': 'Το προφίλ πελάτη δεν βρέθηκε.',
  'Client status updated.': 'Η κατάσταση του πελάτη ενημερώθηκε.',
  'Client updated.': 'Ο πελάτης ενημερώθηκε.',
  Clients: 'Πελάτες',
  'Clients can only pay from their balance.':
    'Οι πελάτες μπορούν να πληρώσουν μόνο από το υπόλοιπό τους.',
  Close: 'Κλείσιμο',
  'Close menu': 'Κλείσιμο μενού',
  Closed: 'Κλειστό',
  Closes: 'Κλείνει',
  'Closing time must be after opening time.':
    'Η ώρα κλεισίματος πρέπει να είναι μετά την ώρα ανοίγματος.',
  'Closure added.': 'Το κλείσιμο προστέθηκε.',
  'Closure deleted.': 'Το κλείσιμο διαγράφηκε.',
  'Closure not found.': 'Το κλείσιμο δεν βρέθηκε.',
  'Closure updated.': 'Το κλείσιμο ενημερώθηκε.',
  Closures: 'Κλεισίματα',
  'Code expires in {{time}}': 'Ο κωδικός λήγει σε {{time}}',
  'Collapse sidebar': 'Σύμπτυξη πλευρικής στήλης',
  Configuration: 'Ρυθμίσεις',
  Confirm: 'Επιβεβαίωση',
  'Confirm new password': 'Επιβεβαίωση νέου κωδικού',
  'Confirm payment': 'Επιβεβαίωση πληρωμής',
  'Confirmation must match the new password.':
    'Η επιβεβαίωση πρέπει να ταιριάζει με τον νέο κωδικό.',
  'Contact Email': 'Email επικοινωνίας',
  'Contact Phone': 'Τηλέφωνο επικοινωνίας',
  Continue: 'Συνέχεια',
  Copied: 'Αντιγράφηκε',
  Copy: 'Αντιγραφή',
  'Copy check-in code': 'Αντιγραφή κωδικού check-in',
  'Could not load more.': 'Δεν ήταν δυνατή η φόρτωση περισσότερων.',
  'Could not remove.': 'Δεν ήταν δυνατή η αφαίρεση.',
  Counter: 'Ταμείο',
  Country: 'Χώρα',
  'Create Client': 'Δημιουργία πελάτη',
  'Create Gym': 'Δημιουργία γυμναστηρίου',
  'Create Gym Admin': 'Δημιουργία διαχειριστή γυμναστηρίου',
  'Create Product': 'Δημιουργία προϊόντος',
  'Create Program': 'Δημιουργία προγράμματος',
  'Create Subscription': 'Δημιουργία συνδρομής',
  'Create an admin and assign them to a gym.':
    'Δημιουργήστε έναν διαχειριστή και αναθέστε τον σε ένα γυμναστήριο.',
  'Create client': 'Δημιουργία πελάτη',
  'Create gym': 'Δημιουργία γυμναστηρίου',
  'Create gym admin': 'Δημιουργία διαχειριστή γυμναστηρίου',
  'Create one to get started.': 'Δημιουργήστε ένα για να ξεκινήσετε.',
  'Create product': 'Δημιουργία προϊόντος',
  'Create program': 'Δημιουργία προγράμματος',
  'Create subscription': 'Δημιουργία συνδρομής',
  'Create your first client to get started.':
    'Δημιουργήστε τον πρώτο σας πελάτη για να ξεκινήσετε.',
  'Create {{level}} program': 'Δημιουργία προγράμματος ({{level}})',
  Created: 'Δημιουργήθηκε',
  'Credit (balance {{amount}})': 'Πίστωση (υπόλοιπο {{amount}})',
  Crunch: 'Κοιλιακοί (crunch)',
  'Current balance': 'Τρέχον υπόλοιπο',
  'Current membership': 'Τρέχουσα συνδρομή',
  'Current password': 'Τρέχων κωδικός',
  'Current password is required.': 'Ο τρέχων κωδικός είναι υποχρεωτικός.',
  'Currently valid': 'Σε ισχύ',
  'Custom Domain': 'Προσαρμοσμένο domain',
  Cycle: 'Κύκλος',
  'Daily pass, visit packs and personal training for {{gender}}.':
    'Ημερήσιο πάσο, πακέτα επισκέψεων και προσωπική προπόνηση για {{gender}}.',
  'Daily passes, visit packs and personal training. Changes apply to new memberships only.':
    'Ημερήσια πάσα, πακέτα επισκέψεων και προσωπική προπόνηση. Οι αλλαγές ισχύουν μόνο για νέες συνδρομές.',
  'Dark theme': 'Σκούρο θέμα',
  Dashboard: 'Πίνακας ελέγχου',
  Date: 'Ημερομηνία',
  'Day {{n}}': 'Ημέρα {{n}}',
  Days: 'Ημέρες',
  Deactivate: 'Απενεργοποίηση',
  'Deactivate gym': 'Απενεργοποίηση γυμναστηρίου',
  'Deactivate {{name}}?': 'Απενεργοποίηση του {{name}};',
  Deadlift: 'Νεκρή άρση',
  'Deducted from your balance now.': 'Αφαιρείται τώρα από το υπόλοιπό σας.',
  Delete: 'Διαγραφή',
  'Delete gym admin': 'Διαγραφή διαχειριστή γυμναστηρίου',
  'Delete program': 'Διαγραφή προγράμματος',
  'Delete the program "{{name}}"?': 'Διαγραφή του προγράμματος «{{name}}»;',
  'Delete {{name}}?': 'Διαγραφή του {{name}};',
  'Demo mode: no SMS is sent. Your code is':
    'Λειτουργία demo: δεν αποστέλλεται SMS. Ο κωδικός σας είναι',
  Description: 'Περιγραφή',
  Disable: 'Απενεργοποίηση',
  'Disable account': 'Απενεργοποίηση λογαριασμού',
  'Disable this account?': 'Απενεργοποίηση αυτού του λογαριασμού;',
  Disabled: 'Απενεργοποιημένο',
  Discard: 'Απόρριψη',
  Dismiss: 'Παράβλεψη',
  Domain: 'Domain',
  Done: 'Τέλος',
  'Done.': 'Ολοκληρώθηκε.',
  Door: 'Είσοδος',
  Drink: 'Ποτό',
  'Duration must be a number.': 'Η διάρκεια πρέπει να είναι αριθμός.',
  'Duration must be a whole number of days.':
    'Η διάρκεια πρέπει να είναι ακέραιος αριθμός ημερών.',
  'Duration must be at least 1 day.':
    'Η διάρκεια πρέπει να είναι τουλάχιστον 1 ημέρα.',
  'Each photo must be 5 MB or smaller.':
    'Κάθε φωτογραφία πρέπει να είναι έως 5 MB.',
  Edit: 'Επεξεργασία',
  'Edit Class': 'Επεξεργασία μαθήματος',
  'Edit Client': 'Επεξεργασία πελάτη',
  'Edit Closure': 'Επεξεργασία κλεισίματος',
  'Edit Gym': 'Επεξεργασία γυμναστηρίου',
  'Edit Gym Admin': 'Επεξεργασία διαχειριστή γυμναστηρίου',
  'Edit Product': 'Επεξεργασία προϊόντος',
  'Edit Program': 'Επεξεργασία προγράμματος',
  'Edit Staff Member': 'Επεξεργασία μέλους προσωπικού',
  'Edit Subscription': 'Επεξεργασία συνδρομής',
  'Edit extra': 'Επεξεργασία έξτρα',
  'Edit gym': 'Επεξεργασία γυμναστηρίου',
  'Edit {{name}}': 'Επεξεργασία: {{name}}',
  Email: 'Email',
  'Email is required': 'Το email είναι υποχρεωτικό',
  Enable: 'Ενεργοποίηση',
  'Enable account': 'Ενεργοποίηση λογαριασμού',
  Enabled: 'Ενεργοποιημένο',
  'End Date': 'Ημερομηνία λήξης',
  'End date must be the same or after start date.':
    'Η ημερομηνία λήξης πρέπει να είναι ίδια ή μετά την ημερομηνία έναρξης.',
  'Ended - remove': 'Έληξε - αφαίρεση',
  'Ending soon': 'Λήγει σύντομα',
  Ends: 'Λήγει',
  'Ends in 1 day': 'Λήγει σε 1 ημέρα',
  'Ends in {{n}} days': 'Λήγει σε {{n}} ημέρες',
  'Ends today': 'Λήγει σήμερα',
  'Enter a check-in code.': 'Εισαγάγετε έναν κωδικό check-in.',
  'Enter a time like 18:30.': 'Εισαγάγετε μια ώρα όπως 18:30.',
  'Enter a valid URL.': 'Εισαγάγετε ένα έγκυρο URL.',
  'Enter a valid amount.': 'Εισαγάγετε ένα έγκυρο ποσό.',
  'Enter a valid date.': 'Εισαγάγετε μια έγκυρη ημερομηνία.',
  'Enter a valid domain (e.g. yourgym.com).':
    'Εισαγάγετε ένα έγκυρο domain (π.χ. togymnastirio.com).',
  'Enter a valid email address.': 'Εισαγάγετε μια έγκυρη διεύθυνση email.',
  'Enter a valid email.': 'Εισαγάγετε ένα έγκυρο email.',
  'Enter a valid https link.': 'Εισαγάγετε έναν έγκυρο σύνδεσμο https.',
  'Enter a valid phone number.': 'Εισαγάγετε έναν έγκυρο αριθμό τηλεφώνου.',
  'Enter a valid timezone.': 'Εισαγάγετε μια έγκυρη ζώνη ώρας.',
  'Enter the card details.': 'Εισαγάγετε τα στοιχεία της κάρτας.',
  'Enter the name on the card.': 'Εισαγάγετε το όνομα στην κάρτα.',
  'Enter the {{length}}-digit code from your bank to confirm this card payment.':
    'Εισαγάγετε τον {{length}}ψήφιο κωδικό από την τράπεζά σας για να επιβεβαιώσετε αυτή την πληρωμή με κάρτα.',
  'Enter your password': 'Εισαγάγετε τον κωδικό σας',
  'Every gym,': 'Κάθε γυμναστήριο,',
  'Exercise (e.g. Barbell Bench Press)': 'Άσκηση (π.χ. Πρέσα πάγκου με μπάρα)',
  'Exercise name is required.': 'Το όνομα της άσκησης είναι υποχρεωτικό.',
  'Expand sidebar': 'Ανάπτυξη πλευρικής στήλης',
  Expires: 'Λήγει',
  Extras: 'Έξτρα',
  'Failed to update password.': 'Η ενημέρωση του κωδικού απέτυχε.',
  'Fill in client details and save your changes.':
    'Συμπληρώστε τα στοιχεία του πελάτη και αποθηκεύστε τις αλλαγές.',
  'Fill in gym admin details and save your changes.':
    'Συμπληρώστε τα στοιχεία του διαχειριστή γυμναστηρίου και αποθηκεύστε τις αλλαγές.',
  'Fill in gym details and save your changes.':
    'Συμπληρώστε τα στοιχεία του γυμναστηρίου και αποθηκεύστε τις αλλαγές.',
  Filter: 'Φίλτρο',
  'Filter ({{n}})': 'Φίλτρο ({{n}})',
  'Filter by status': 'Φιλτράρισμα ανά κατάσταση',
  Finished: 'Ολοκληρώθηκε',
  'Finished 1 day ago': 'Ολοκληρώθηκε πριν από 1 ημέρα',
  'Finished {{n}} days ago': 'Ολοκληρώθηκε πριν από {{n}} ημέρες',
  'Focus (e.g. Chest & Triceps)': 'Εστίαση (π.χ. Στήθος & Τρικέφαλοι)',
  For: 'Για',
  From: 'Από',
  'From date': 'Από ημερομηνία',
  'Full Name': 'Ονοματεπώνυμο',
  'Full name is required.': 'Το ονοματεπώνυμο είναι υποχρεωτικό.',
  'Funds added to the balance.': 'Τα χρήματα προστέθηκαν στο υπόλοιπο.',
  'Funds added.': 'Τα χρήματα προστέθηκαν.',
  Gender: 'Φύλο',
  Germany: 'Γερμανία',
  'Good afternoon,': 'Καλό απόγευμα,',
  'Good evening,': 'Καλησπέρα,',
  'Good morning,': 'Καλημέρα,',
  'Google Maps link (optional)': 'Σύνδεσμος Google Maps (προαιρετικό)',
  Greece: 'Ελλάδα',
  Gym: 'Γυμναστήριο',
  'Gym Name': 'Όνομα γυμναστηρίου',
  'Gym added.': 'Το γυμναστήριο προστέθηκε.',
  'Gym admin': 'Διαχειριστής γυμναστηρίου',
  'Gym admin created.': 'Ο διαχειριστής γυμναστηρίου δημιουργήθηκε.',
  'Gym admin deleted.': 'Ο διαχειριστής γυμναστηρίου διαγράφηκε.',
  'Gym admin not found.': 'Ο διαχειριστής γυμναστηρίου δεν βρέθηκε.',
  'Gym admin updated.': 'Ο διαχειριστής γυμναστηρίου ενημερώθηκε.',
  'Gym admins': 'Διαχειριστές γυμναστηρίων',
  'Gym created.': 'Το γυμναστήριο δημιουργήθηκε.',
  'Gym is required.': 'Το γυμναστήριο είναι υποχρεωτικό.',
  'Gym name is required.': 'Το όνομα του γυμναστηρίου είναι υποχρεωτικό.',
  'Gym not found.': 'Το γυμναστήριο δεν βρέθηκε.',
  'Gym photo {{n}}': 'Φωτογραφία γυμναστηρίου {{n}}',
  'Gym status updated.': 'Η κατάσταση του γυμναστηρίου ενημερώθηκε.',
  'Gym updated.': 'Το γυμναστήριο ενημερώθηκε.',
  'Gym:': 'Γυμναστήριο:',
  Gyms: 'Γυμναστήρια',
  'Gyms, members, subscriptions and platform revenue.':
    'Γυμναστήρια, μέλη, συνδρομές και έσοδα της πλατφόρμας.',
  Hidden: 'Κρυφό',
  Hide: 'Απόκρυψη',
  History: 'Ιστορικό',
  'Holidays &': 'Αργίες &',
  Home: 'Αρχική',
  Hours: 'Ώρες',
  'How your gym is doing today.': 'Πώς πάει το γυμναστήριό σας σήμερα.',
  'Image uploaded.': 'Η εικόνα μεταφορτώθηκε.',
  'In the gym now': 'Τώρα στο γυμναστήριο',
  Inactive: 'Ανενεργό',
  'Inside now': 'Μέσα τώρα',
  Instructor: 'Εκπαιδευτής',
  Intermediate: 'Μεσαίος',
  'Invalid card.': 'Μη έγκυρη κάρτα.',
  'Invalid email or password.': 'Λανθασμένο email ή κωδικός.',
  'Invalid image.': 'Μη έγκυρη εικόνα.',
  Italy: 'Ιταλία',
  'Its admins and members are blocked until you activate the gym again. Nothing is deleted.':
    'Οι διαχειριστές και τα μέλη του αποκλείονται μέχρι να ενεργοποιήσετε ξανά το γυμναστήριο. Τίποτα δεν διαγράφεται.',
  'Just now': 'Μόλις τώρα',
  'Keep membership': 'Διατήρηση συνδρομής',
  'Keep subscription': 'Διατήρηση συνδρομής',
  Language: 'Γλώσσα',
  'Last 30 days': 'Τελευταίες 30 ημέρες',
  'Last 7 days': 'Τελευταίες 7 ημέρες',
  'Last updated': 'Τελευταία ενημέρωση',
  'Last {{n}}': 'Τελευταία {{n}}',
  'Lat pulldown': 'Έλξη πλατιάς λαβής',
  'Latest check-ins': 'Τελευταία check-in',
  'Latitude must be between -90 and 90.':
    'Το γεωγραφικό πλάτος πρέπει να είναι μεταξύ -90 και 90.',
  'Leave a price empty to take it off the list.':
    'Αφήστε μια τιμή κενή για να την αφαιρέσετε από τη λίστα.',
  'Leg press': 'Πρέσα ποδιών',
  'Let this client sign in and check in again.':
    'Να επιτρέπεται ξανά στον πελάτη σύνδεση και check-in.',
  'Let’s train': 'Ας προπονηθούμε',
  Level: 'Επίπεδο',
  'Light theme': 'Ανοιχτό θέμα',
  'Lines shown under the price list for every member, for example opening hours or classes included.':
    'Γραμμές κάτω από τον τιμοκατάλογο που βλέπει κάθε μέλος, για παράδειγμα ώρες λειτουργίας ή μαθήματα που περιλαμβάνονται.',
  Loading: 'Φόρτωση',
  Location: 'Τοποθεσία',
  'Location is required.': 'Η τοποθεσία είναι υποχρεωτική.',
  'Location not found.': 'Η τοποθεσία δεν βρέθηκε.',
  'Login failed. Please try again.': 'Η σύνδεση απέτυχε. Δοκιμάστε ξανά.',
  'Logo URL': 'URL λογότυπου',
  'Longitude must be between -180 and 180.':
    'Το γεωγραφικό μήκος πρέπει να είναι μεταξύ -180 και 180.',
  'Low balance': 'Χαμηλό υπόλοιπο',
  Lunge: 'Εκπτώσεις (lunge)',
  'MM/YY': 'ΜΜ/ΕΕ',
  'Made on the spot and payable only by cash at the gym.':
    'Φτιάχνεται επί τόπου και πληρώνεται μόνο με μετρητά στο γυμναστήριο.',
  'Made to order cash only': 'Κατόπιν παραγγελίας, μόνο μετρητά',
  'Made to order · cash only': 'Κατόπιν παραγγελίας · μόνο μετρητά',
  Main: 'Κεντρικό',
  Manage: 'Διαχειριστείτε',
  Map: 'Χάρτης',
  'Map style': 'Στυλ χάρτη',
  'Max amount': 'Μέγιστο ποσό',
  'Maximum 7 sessions per week.': 'Το πολύ 7 συνεδρίες την εβδομάδα.',
  Member: 'Μέλος',
  'Member area': 'Περιοχή μελών',
  Members: 'Μέλη',
  'Members choose where to train from your gyms.':
    'Τα μέλη επιλέγουν πού θα προπονηθούν από τα γυμναστήριά σας.',
  'Members visiting': 'Μέλη σε επίσκεψη',
  'Members will no longer see it on the price list.':
    'Τα μέλη δεν θα το βλέπουν πλέον στον τιμοκατάλογο.',
  'Members, memberships, check-ins and billing — one calm platform for every gym you run.':
    'Μέλη, συνδρομές, check-in και χρεώσεις — μία ήρεμη πλατφόρμα για κάθε γυμναστήριο που διαχειρίζεστε.',
  Membership: 'Συνδρομή',
  'Membership assigned to {{name}}.':
    'Η συνδρομή ανατέθηκε στον/στην {{name}}.',
  'Membership assigned.': 'Η συνδρομή ανατέθηκε.',
  'Membership cancelled.': 'Η συνδρομή ακυρώθηκε.',
  'Membership history': 'Ιστορικό συνδρομών',
  'Membership not found.': 'Η συνδρομή δεν βρέθηκε.',
  'Membership plan not found or inactive.':
    'Το πακέτο συνδρομής δεν βρέθηκε ή είναι ανενεργό.',
  'Membership plan not found.': 'Το πακέτο συνδρομής δεν βρέθηκε.',
  'Membership renewed.': 'Η συνδρομή ανανεώθηκε.',
  'Membership saved.': 'Η συνδρομή αποθηκεύτηκε.',
  'Membership subscribed.': 'Η συνδρομή ολοκληρώθηκε.',
  'Memberships and check-ins over time.': 'Συνδρομές και check-in στο χρόνο.',
  Men: 'Άνδρες',
  Menu: 'Μενού',
  Merchandise: 'Εμπορεύματα',
  Method: 'Μέθοδος',
  'Min amount': 'Ελάχιστο ποσό',
  'Mon-Fri 06:00-22:00': 'Δευ-Παρ 06:00-22:00',
  Monthly: 'Μηνιαίο',
  Movement: 'Κίνηση',
  'Multi-tenant · Role-based · Secure':
    'Πολλαπλοί μισθωτές · Βάσει ρόλων · Ασφαλές',
  My: 'Τα δικά μου',
  'My gyms': 'Τα γυμναστήριά μου',
  Name: 'Όνομα',
  'Name is required.': 'Το όνομα είναι υποχρεωτικό.',
  'Name on card': 'Όνομα στην κάρτα',
  'Network error. Please verify your connection and try again.':
    'Σφάλμα δικτύου. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.',
  'New Password (optional)': 'Νέος κωδικός (προαιρετικό)',
  'New Year holidays': 'Πρωτοχρονιάτικες διακοπές',
  'New password': 'Νέος κωδικός',
  'New password must be at least 8 characters.':
    'Ο νέος κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες.',
  'New password must contain a number.':
    'Ο νέος κωδικός πρέπει να περιέχει έναν αριθμό.',
  'New password must contain an uppercase letter.':
    'Ο νέος κωδικός πρέπει να περιέχει ένα κεφαλαίο γράμμα.',
  Next: 'Επόμενο',
  'Next due': 'Επόμενη προθεσμία',
  'No active client profile for this account.':
    'Δεν υπάρχει ενεργό προφίλ πελάτη για αυτόν τον λογαριασμό.',
  'No active membership found. Please renew before checking in.':
    'Δεν βρέθηκε ενεργή συνδρομή. Ανανεώστε πριν κάνετε check-in.',
  'No active membership. Pick a plan to get started.':
    'Δεν υπάρχει ενεργή συνδρομή. Επιλέξτε ένα πακέτο για να ξεκινήσετε.',
  'No check-ins recorded yet.': 'Δεν έχουν καταγραφεί check-in ακόμη.',
  'No check-ins yet.': 'Δεν υπάρχουν check-in ακόμη.',
  'No classes': 'Κανένα μάθημα',
  'No classes today.': 'Δεν υπάρχουν μαθήματα σήμερα.',
  'No classes yet': 'Δεν υπάρχουν μαθήματα ακόμη',
  'No client found for that code in this gym.':
    'Δεν βρέθηκε πελάτης με αυτόν τον κωδικό σε αυτό το γυμναστήριο.',
  'No clients yet': 'Δεν υπάρχουν πελάτες ακόμη',
  'No closures registered': 'Δεν έχουν καταχωριστεί κλεισίματα',
  'No extras yet. Add a daily pass or a visit pack.':
    'Δεν υπάρχουν έξτρα ακόμη. Προσθέστε ένα ημερήσιο πάσο ή ένα πακέτο επισκέψεων.',
  'No gym admins yet': 'Δεν υπάρχουν διαχειριστές γυμναστηρίων ακόμη',
  'No gyms are open right now.':
    'Δεν υπάρχουν ανοιχτά γυμναστήρια αυτή τη στιγμή.',
  'No gyms match': 'Κανένα γυμναστήριο δεν ταιριάζει',
  'No gyms yet': 'Δεν υπάρχουν γυμναστήρια ακόμη',
  'No instructor yet': 'Δεν υπάρχει εκπαιδευτής ακόμη',
  'No matches': 'Κανένα αποτέλεσμα',
  'No membership plans are available for you right now. If this looks wrong, ask your gym to check your profile.':
    'Δεν υπάρχουν διαθέσιμα πακέτα συνδρομής για εσάς αυτή τη στιγμή. Αν κάτι δεν φαίνεται σωστό, ζητήστε από το γυμναστήριό σας να ελέγξει το προφίλ σας.',
  'No memberships end in the next 7 days.':
    'Καμία συνδρομή δεν λήγει τις επόμενες 7 ημέρες.',
  'No memberships match these filters.':
    'Καμία συνδρομή δεν ταιριάζει με αυτά τα φίλτρα.',
  'No memberships recorded yet.': 'Δεν έχουν καταγραφεί συνδρομές ακόμη.',
  'No memberships yet': 'Δεν υπάρχουν συνδρομές ακόμη',
  'No payments recorded yet': 'Δεν έχουν καταγραφεί πληρωμές ακόμη',
  'No photos yet. Members will see the photos you add under the price list.':
    'Δεν υπάρχουν φωτογραφίες ακόμη. Τα μέλη θα βλέπουν τις φωτογραφίες που προσθέτετε κάτω από τον τιμοκατάλογο.',
  'No products available at your gym right now.':
    'Δεν υπάρχουν διαθέσιμα προϊόντα στο γυμναστήριό σας αυτή τη στιγμή.',
  'No products yet': 'Δεν υπάρχουν προϊόντα ακόμη',
  'No staff yet': 'Δεν υπάρχει προσωπικό ακόμη',
  'No subscriptions yet': 'Δεν υπάρχουν συνδρομές ακόμη',
  'No transactions match these filters':
    'Καμία συναλλαγή δεν ταιριάζει με αυτά τα φίλτρα',
  'No transactions yet': 'Δεν υπάρχουν συναλλαγές ακόμη',
  'No visits remaining on this membership.':
    'Δεν απομένουν επισκέψεις σε αυτή τη συνδρομή.',
  'No {{level}} programs published yet':
    'Δεν έχουν δημοσιευτεί προγράμματα ({{level}}) ακόμη',
  'No {{level}} programs yet': 'Δεν υπάρχουν προγράμματα ({{level}}) ακόμη',
  'Not assigned': 'Δεν έχει ανατεθεί',
  'Not set': 'Δεν έχει οριστεί',
  'Not the paperwork.': 'Όχι τα χαρτιά.',
  'Note {{n}}': 'Σημείωση {{n}}',
  Notes: 'Σημειώσεις',
  'Notes cannot be empty.': 'Οι σημειώσεις δεν μπορούν να είναι κενές.',
  'Notes saved.': 'Οι σημειώσεις αποθηκεύτηκαν.',
  'Nothing here yet': 'Δεν υπάρχει τίποτα εδώ ακόμη',
  'Nothing matches "{{search}}".': 'Τίποτα δεν ταιριάζει με «{{search}}».',
  Now: 'Τώρα',
  'On the timetable': 'Στο πρόγραμμα',
  Online: 'Online',
  'Only JPEG, PNG or WebP images are allowed.':
    'Επιτρέπονται μόνο εικόνες JPEG, PNG ή WebP.',
  'Only Visa and Mastercard are accepted.':
    'Γίνονται δεκτές μόνο Visa και Mastercard.',
  'Only card payments need verification.':
    'Επαλήθευση χρειάζονται μόνο οι πληρωμές με κάρτα.',
  'Only members verify card payments.':
    'Μόνο τα μέλη επαληθεύουν πληρωμές με κάρτα.',
  Open: 'Ανοιχτό',
  'Open attendance': 'Άνοιγμα παρουσιών',
  'Open in Google Maps': 'Άνοιγμα στο Google Maps',
  'Open map': 'Άνοιγμα χάρτη',
  'Open menu': 'Άνοιγμα μενού',
  'Open to members': 'Ανοιχτό στα μέλη',
  Opens: 'Ανοίγει',
  Operations: 'Λειτουργίες',
  Our: 'Τα δικά μας',
  Overdue: 'Εκπρόθεσμο',
  'Overdue subscriptions': 'Εκπρόθεσμες συνδρομές',
  Overview: 'Επισκόπηση',
  'Page {{n}}': 'Σελίδα {{n}}',
  Pagination: 'Σελιδοποίηση',
  'Paid in cash at the counter, so the membership is paid right away. If the client already has a membership running, this one is queued and starts the day after the last one ends. Members who pay by card or from their balance subscribe in their own app.':
    'Πληρώνεται με μετρητά στο ταμείο, επομένως η συνδρομή εξοφλείται αμέσως. Αν ο πελάτης έχει ήδη συνδρομή σε ισχύ, αυτή μπαίνει στην ουρά και ξεκινά την επόμενη ημέρα μετά τη λήξη της προηγούμενης. Τα μέλη που πληρώνουν με κάρτα ή από το υπόλοιπό τους κάνουν συνδρομή από τη δική τους εφαρμογή.',
  'Paid through': 'Πληρωμένο έως',
  'Paid through {{date}}.': 'Πληρωμένο έως {{date}}.',
  'Passes and extras': 'Πάσα και έξτρα',
  Password: 'Κωδικός',
  'Password is required': 'Ο κωδικός είναι υποχρεωτικός',
  'Password must be at least 8 characters.':
    'Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες.',
  'Password must contain a number.':
    'Ο κωδικός πρέπει να περιέχει έναν αριθμό.',
  'Password must contain an uppercase letter.':
    'Ο κωδικός πρέπει να περιέχει ένα κεφαλαίο γράμμα.',
  'Password updated.': 'Ο κωδικός ενημερώθηκε.',
  'Past due': 'Εκπρόθεσμο',
  'Paste or scan the member code':
    'Επικολλήστε ή σαρώστε τον κωδικό του μέλους',
  'Paste the share link from Google Maps. Without it members get a link built from the pin.':
    'Επικολλήστε τον σύνδεσμο κοινής χρήσης από το Google Maps. Χωρίς αυτόν, τα μέλη παίρνουν σύνδεσμο που δημιουργείται από την καρφίτσα.',
  Payment: 'Πληρωμή',
  'Payment Method': 'Τρόπος πληρωμής',
  'Payment confirmed.': 'Η πληρωμή επιβεβαιώθηκε.',
  'Payment method': 'Τρόπος πληρωμής',
  'Payment recorded.': 'Η πληρωμή καταγράφηκε.',
  'Payment verified.': 'Η πληρωμή επαληθεύτηκε.',
  'Payment verified. The deposit was added to your balance.':
    'Η πληρωμή επαληθεύτηκε. Η κατάθεση προστέθηκε στο υπόλοιπό σας.',
  Pending: 'Σε εκκρεμότητα',
  Period: 'Περίοδος',
  'Personal Training': 'Προσωπική προπόνηση',
  Phone: 'Τηλέφωνο',
  Photo: 'Φωτογραφία',
  'Photo deleted.': 'Η φωτογραφία διαγράφηκε.',
  'Photo not found.': 'Η φωτογραφία δεν βρέθηκε.',
  'Photo uploaded.': 'Η φωτογραφία μεταφορτώθηκε.',
  Photos: 'Φωτογραφίες',
  'Pick the gym on the map.': 'Επιλέξτε το γυμναστήριο στον χάρτη.',
  'Pin not set': 'Δεν έχει οριστεί καρφίτσα',
  'Pin on the map': 'Καρφίτσα στον χάρτη',
  Plan: 'Πακέτο',
  'Plan Name': 'Όνομα πακέτου',
  'Plan changes apply to the next payment.':
    'Οι αλλαγές πακέτου ισχύουν από την επόμενη πληρωμή.',
  'Plan created.': 'Το πακέτο δημιουργήθηκε.',
  'Plan is required.': 'Το πακέτο είναι υποχρεωτικό.',
  'Plan name is required.': 'Το όνομα του πακέτου είναι υποχρεωτικό.',
  'Plan updated.': 'Το πακέτο ενημερώθηκε.',
  'Plan visibility updated.': 'Η ορατότητα του πακέτου ενημερώθηκε.',
  Plank: 'Σανίδα',
  Platform: 'Πλατφόρμα',
  'Platform owner': 'Ιδιοκτήτης πλατφόρμας',
  'Platform revenue': 'Έσοδα πλατφόρμας',
  'Please confirm the new password.': 'Επιβεβαιώστε τον νέο κωδικό.',
  'Please enter a valid email address': 'Εισαγάγετε μια έγκυρη διεύθυνση email',
  Position: 'Αρχική θέση',
  Previous: 'Προηγούμενο',
  Price: 'Τιμή',
  'Price ({{currency}})': 'Τιμή ({{currency}})',
  'Price cannot be negative.': 'Η τιμή δεν μπορεί να είναι αρνητική.',
  'Price is too high.': 'Η τιμή είναι πολύ υψηλή.',
  'Price list': 'Τιμοκατάλογος',
  'Price list saved.': 'Ο τιμοκατάλογος αποθηκεύτηκε.',
  'Price must be a number.': 'Η τιμή πρέπει να είναι αριθμός.',
  'Prices for': 'Τιμές για',
  Product: 'Προϊόν',
  'Product created.': 'Το προϊόν δημιουργήθηκε.',
  'Product name is required.': 'Το όνομα του προϊόντος είναι υποχρεωτικό.',
  'Product not found or unavailable.':
    'Το προϊόν δεν βρέθηκε ή δεν είναι διαθέσιμο.',
  'Product not found.': 'Το προϊόν δεν βρέθηκε.',
  'Product updated.': 'Το προϊόν ενημερώθηκε.',
  'Product visibility updated.': 'Η ορατότητα του προϊόντος ενημερώθηκε.',
  Products: 'Προϊόντα',
  'Program Name': 'Όνομα προγράμματος',
  'Program cover': 'Εξώφυλλο προγράμματος',
  'Program created.': 'Το πρόγραμμα δημιουργήθηκε.',
  'Program deleted.': 'Το πρόγραμμα διαγράφηκε.',
  'Program level': 'Επίπεδο προγράμματος',
  'Program name is required.': 'Το όνομα του προγράμματος είναι υποχρεωτικό.',
  'Program updated.': 'Το πρόγραμμα ενημερώθηκε.',
  'Protein shake': 'Σέικ πρωτεΐνης',
  'Published to gyms': 'Δημοσιευμένο στα γυμναστήρια',
  'Pull-up': 'Έλξεις',
  'Purchase completed.': 'Η αγορά ολοκληρώθηκε.',
  'Purchase failed.': 'Η αγορά απέτυχε.',
  'Purchase from the gym using your balance.':
    'Αγοράστε από το γυμναστήριο με το υπόλοιπό σας.',
  'Push-up': 'Push-up',
  Reactivate: 'Επανενεργοποίηση',
  Reason: 'Αιτία',
  'Reason is required.': 'Η αιτία είναι υποχρεωτική.',
  'Record Payment': 'Καταγραφή πληρωμής',
  'Record payment': 'Καταγραφή πληρωμής',
  Reference: 'Αναφορά',
  Remove: 'Αφαίρεση',
  'Remove "{{name}}" from the timetable?':
    'Αφαίρεση του «{{name}}» από το πρόγραμμα;',
  'Remove class': 'Αφαίρεση μαθήματος',
  'Remove closure': 'Αφαίρεση κλεισίματος',
  'Remove exercise': 'Αφαίρεση άσκησης',
  'Remove note {{n}}': 'Αφαίρεση σημείωσης {{n}}',
  'Remove photo {{n}}': 'Αφαίρεση φωτογραφίας {{n}}',
  'Remove the closure "{{reason}}"?': 'Αφαίρεση του κλεισίματος «{{reason}}»;',
  'Remove this photo?': 'Αφαίρεση αυτής της φωτογραφίας;',
  Renew: 'Ανανέωση',
  'Renew Membership': 'Ανανέωση συνδρομής',
  'Renew membership': 'Ανανέωση συνδρομής',
  Reopen: 'Επαναλειτουργία',
  Reps: 'Επαναλήψεις',
  'Reps must be at least 1.': 'Οι επαναλήψεις πρέπει να είναι τουλάχιστον 1.',
  Rest: 'Ξεκούραση',
  'Rest (sec)': 'Ξεκούραση (δευτ.)',
  'Rest cannot be negative.': 'Η ξεκούραση δεν μπορεί να είναι αρνητική.',
  'Revenue all time': 'Έσοδα συνολικά',
  'Revenue this month': 'Έσοδα αυτόν τον μήνα',
  'Review member profile information.':
    'Ελέγξτε τα στοιχεία του προφίλ του μέλους.',
  'Rows per page': 'Γραμμές ανά σελίδα',
  'Run the gym.': 'Διαχειριστείτε το γυμναστήριο.',
  Running: 'Τρέξιμο',
  'Running from': 'Σε ισχύ από',
  'Running until': 'Σε ισχύ έως',
  'Same as last week': 'Ίδια με την προηγούμενη εβδομάδα',
  Satellite: 'Δορυφόρος',
  Save: 'Αποθήκευση',
  'Save 1 change': 'Αποθήκευση 1 αλλαγής',
  'Save notes': 'Αποθήκευση σημειώσεων',
  'Save {{n}} changes': 'Αποθήκευση {{n}} αλλαγών',
  Saved: 'Αποθηκεύτηκε',
  Saving: 'Αποθήκευση',
  'Scanner element not ready.': 'Το στοιχείο σάρωσης δεν είναι έτοιμο.',
  Search: 'Αναζήτηση',
  'Search by name, location or admin email':
    'Αναζήτηση με όνομα, τοποθεσία ή email διαχειριστή',
  'Search classes': 'Αναζήτηση μαθημάτων',
  'Search clients': 'Αναζήτηση πελατών',
  'Search closures': 'Αναζήτηση κλεισιμάτων',
  'Search gyms': 'Αναζήτηση γυμναστηρίων',
  'Search memberships': 'Αναζήτηση συνδρομών',
  'Search products': 'Αναζήτηση προϊόντων',
  'Search staff': 'Αναζήτηση προσωπικού',
  'Search this table': 'Αναζήτηση σε αυτόν τον πίνακα',
  'Seated row': 'Κωπηλατική καθιστή',
  'Select a client to charge their balance.':
    'Επιλέξτε έναν πελάτη για να φορτίσετε το υπόλοιπό του.',
  'Select a client.': 'Επιλέξτε έναν πελάτη.',
  'Select a client...': 'Επιλέξτε πελάτη...',
  'Select a gym...': 'Επιλέξτε γυμναστήριο...',
  'Select a plan...': 'Επιλέξτε πακέτο...',
  'Select a valid billing cycle.': 'Επιλέξτε έγκυρο κύκλο χρέωσης.',
  'Select a valid category.': 'Επιλέξτε έγκυρη κατηγορία.',
  'Select a valid difficulty level.': 'Επιλέξτε έγκυρο επίπεδο δυσκολίας.',
  'Select a valid payment method.': 'Επιλέξτε έγκυρο τρόπο πληρωμής.',
  'Select a valid plan type.': 'Επιλέξτε έγκυρο τύπο πακέτου.',
  'Select at least one day.': 'Επιλέξτε τουλάχιστον μία ημέρα.',
  'Select male or female.': 'Επιλέξτε άνδρας ή γυναίκα.',
  'Select...': 'Επιλογή...',
  'Sell a membership to a client at the counter.':
    'Πουλήστε μια συνδρομή σε έναν πελάτη στο ταμείο.',
  'Sell a membership to this client':
    'Πουλήστε μια συνδρομή σε αυτόν τον πελάτη',
  'Sell another period to this client. Pick the plan; it starts the day after their last membership ends.':
    'Πουλήστε μια ακόμη περίοδο σε αυτόν τον πελάτη. Επιλέξτε το πακέτο· ξεκινά την επόμενη ημέρα μετά τη λήξη της τελευταίας συνδρομής του.',
  'Send a new code': 'Αποστολή νέου κωδικού',
  'Sending...': 'Αποστολή...',
  'Server error. Please try again later.':
    'Σφάλμα διακομιστή. Δοκιμάστε ξανά αργότερα.',
  'Sessions / Week': 'Συνεδρίες / Εβδομάδα',
  'Sessions per week must be a number.':
    'Οι συνεδρίες ανά εβδομάδα πρέπει να είναι αριθμός.',
  'Sessions per week must be a whole number.':
    'Οι συνεδρίες ανά εβδομάδα πρέπει να είναι ακέραιος αριθμός.',
  'Set the category, photo, price and stock.':
    'Ορίστε κατηγορία, φωτογραφία, τιμή και απόθεμα.',
  'Set the standard price list your members see: a price for every weekly frequency and term, per gender.':
    'Ορίστε τον βασικό τιμοκατάλογο που βλέπουν τα μέλη σας: μια τιμή για κάθε εβδομαδιαία συχνότητα και διάρκεια, ανά φύλο.',
  'Set the standard price list your members see: one price for every weekly frequency and term, for both men and women.':
    'Ορίστε τον βασικό τιμοκατάλογο που βλέπουν τα μέλη σας: μία τιμή για κάθε εβδομαδιαία συχνότητα και διάρκεια, για άνδρες και γυναίκες.',
  'Set weekly volume and design each training day.':
    'Ορίστε τον εβδομαδιαίο όγκο και σχεδιάστε κάθε ημέρα προπόνησης.',
  Sets: 'Σετ',
  'Sets must be at least 1.': 'Τα σετ πρέπει να είναι τουλάχιστον 1.',
  'Shakes and smoothies are made at the counter and paid in cash.':
    'Τα σέικ και τα smoothies φτιάχνονται στο ταμείο και πληρώνονται με μετρητά.',
  'Shakes and smoothies can only be paid in cash.':
    'Τα σέικ και τα smoothies πληρώνονται μόνο με μετρητά.',
  'Shoulder press': 'Πρέσα ώμων',
  Show: 'Εμφάνιση',
  'Show this code at reception.': 'Δείξτε αυτόν τον κωδικό στη ρεσεψιόν.',
  'Show your gym on the price list: equipment, classes, the front desk.':
    'Παρουσιάστε το γυμναστήριό σας στον τιμοκατάλογο: εξοπλισμός, μαθήματα, ρεσεψιόν.',
  'Showing {{from}}–{{to}} of {{total}}': '{{from}}–{{to}} από {{total}}',
  'Shows memberships that were running at any time in this period.':
    'Εμφανίζει συνδρομές που ήταν σε ισχύ οποιαδήποτε στιγμή σε αυτή την περίοδο.',
  'Sign in': 'Σύνδεση',
  'Sign in to continue.': 'Συνδεθείτε για να συνεχίσετε.',
  'Sign out': 'Αποσύνδεση',
  'Signed in.': 'Συνδεθήκατε.',
  'Signing in': 'Σύνδεση',
  Smoothie: 'Smoothie',
  Snack: 'Σνακ',
  'Something went wrong. Please try again.':
    'Κάτι πήγε στραβά. Δοκιμάστε ξανά.',
  Specialty: 'Ειδικότητα',
  'Spend it on memberships and products at your gym.':
    'Ξοδέψτε το σε συνδρομές και προϊόντα στο γυμναστήριό σας.',
  Squat: 'Καθίσματα (squat)',
  Staff: 'Προσωπικό',
  'Staff member': 'Μέλος προσωπικού',
  'Staff member created.': 'Το μέλος προσωπικού δημιουργήθηκε.',
  'Staff member not found or inactive.':
    'Το μέλος προσωπικού δεν βρέθηκε ή είναι ανενεργό.',
  'Staff member not found.': 'Το μέλος προσωπικού δεν βρέθηκε.',
  'Staff member status updated.':
    'Η κατάσταση του μέλους προσωπικού ενημερώθηκε.',
  'Staff member updated.': 'Το μέλος προσωπικού ενημερώθηκε.',
  'Standard subscriptions': 'Βασικές συνδρομές',
  'Start Date': 'Ημερομηνία έναρξης',
  'Start camera scan': 'Έναρξη σάρωσης με κάμερα',
  'Start the payment again.': 'Ξεκινήστε ξανά την πληρωμή.',
  'Starting position, how to move and a tip. Shown when a member opens the exercise.':
    'Αρχική θέση, πώς να κινηθείτε και μια συμβουλή. Εμφανίζεται όταν ένα μέλος ανοίγει την άσκηση.',
  Starts: 'Ξεκινά',
  'Starts in 1 day': 'Ξεκινά σε 1 ημέρα',
  'Starts in {{n}} days': 'Ξεκινά σε {{n}} ημέρες',
  'Starts today': 'Ξεκινά σήμερα',
  'Starts {{start}} · Ends {{end}}': 'Ξεκινά {{start}} · Λήγει {{end}}',
  'Starts {{start}}, ends {{end}} (queued after the current membership).':
    'Ξεκινά στις {{start}}, λήγει στις {{end}} (στην ουρά μετά την τρέχουσα συνδρομή).',
  'Starts {{start}}, ends {{end}}.':
    'Ξεκινά στις {{start}}, λήγει στις {{end}}.',
  Status: 'Κατάσταση',
  Stock: 'Απόθεμα',
  'Stock cannot be negative.': 'Το απόθεμα δεν μπορεί να είναι αρνητικό.',
  'Stock must be a number.': 'Το απόθεμα πρέπει να είναι αριθμός.',
  'Stock must be a whole number.':
    'Το απόθεμα πρέπει να είναι ακέραιος αριθμός.',
  'Stop camera': 'Διακοπή κάμερας',
  Street: 'Δρόμος',
  'Street, City': 'Οδός, Πόλη',
  Subdomain: 'Υποτομέας',
  'Subdomain can only contain lowercase letters, numbers, and hyphens.':
    'Ο υποτομέας μπορεί να περιέχει μόνο πεζά γράμματα, αριθμούς και παύλες.',
  Subscribe: 'Συνδρομή',
  'Subscribe a gym to a platform plan.':
    'Εγγράψτε ένα γυμναστήριο σε πακέτο της πλατφόρμας.',
  'Subscribe to a plan with your credit or card.':
    'Κάντε συνδρομή σε πακέτο με πίστωση ή κάρτα.',
  'Subscribe: {{frequency}}, {{term}}, {{price}}':
    'Συνδρομή: {{frequency}}, {{term}}, {{price}}',
  'Subscribe: {{plan}}': 'Συνδρομή: {{plan}}',
  Subscription: 'Συνδρομή',
  'Subscription created.': 'Η συνδρομή δημιουργήθηκε.',
  'Subscription failed.': 'Η συνδρομή απέτυχε.',
  'Subscription not found.': 'Η συνδρομή δεν βρέθηκε.',
  'Subscription status updated.': 'Η κατάσταση της συνδρομής ενημερώθηκε.',
  'Subscription updated.': 'Η συνδρομή ενημερώθηκε.',
  Subscriptions: 'Συνδρομές',
  Supplement: 'Συμπλήρωμα',
  'Switch to dark theme': 'Εναλλαγή σε σκούρο θέμα',
  'Switch to light theme': 'Εναλλαγή σε ανοιχτό θέμα',
  'Tap a price to subscribe: pick your weekly visits and how long.':
    'Πατήστε μια τιμή για να κάνετε συνδρομή: επιλέξτε τις εβδομαδιαίες επισκέψεις και τη διάρκεια.',
  'That subdomain or custom domain is already in use.':
    'Αυτός ο υποτομέας ή το προσαρμοσμένο domain χρησιμοποιείται ήδη.',
  'The amount cannot be negative.': 'Το ποσό δεν μπορεί να είναι αρνητικό.',
  'The class must end after it starts.':
    'Το μάθημα πρέπει να τελειώνει μετά την έναρξή του.',
  'The client': 'Ο πελάτης',
  'The code has expired. Start the payment again.':
    'Ο κωδικός έχει λήξει. Ξεκινήστε ξανά την πληρωμή.',
  'The image must be 5 MB or smaller.': 'Η εικόνα πρέπει να είναι έως 5 MB.',
  'The link is too long.': 'Ο σύνδεσμος είναι πολύ μεγάλος.',
  'The minimum amount must not exceed the maximum.':
    'Το ελάχιστο ποσό δεν πρέπει να υπερβαίνει το μέγιστο.',
  'The minimum is above the maximum.':
    'Το ελάχιστο είναι μεγαλύτερο από το μέγιστο.',
  'The request conflicts with existing data.':
    'Το αίτημα έρχεται σε σύγκρουση με υπάρχοντα δεδομένα.',
  'The requested resource could not be found.':
    'Ο πόρος που ζητήθηκε δεν βρέθηκε.',
  'The selected gym does not exist.': 'Το επιλεγμένο γυμναστήριο δεν υπάρχει.',
  'The start date is after the end date.':
    'Η ημερομηνία έναρξης είναι μετά την ημερομηνία λήξης.',
  'The start date must not be after the end date.':
    'Η ημερομηνία έναρξης δεν πρέπει να είναι μετά την ημερομηνία λήξης.',
  'The subscription changed while recording the payment. Please retry.':
    'Η συνδρομή άλλαξε κατά την καταγραφή της πληρωμής. Δοκιμάστε ξανά.',
  'They can no longer be assigned to classes. Classes they already teach keep them as the instructor.':
    'Δεν μπορούν πλέον να ανατεθούν σε μαθήματα. Τα μαθήματα που ήδη διδάσκουν τους κρατούν ως εκπαιδευτές.',
  'This card has expired.': 'Αυτή η κάρτα έχει λήξει.',
  'This client account is not active.':
    'Αυτός ο λογαριασμός πελάτη δεν είναι ενεργός.',
  'This client just checked in.': 'Αυτός ο πελάτης μόλις έκανε check-in.',
  'This code has expired.': 'Αυτός ο κωδικός έχει λήξει.',
  'This gym already has a subscription.':
    'Αυτό το γυμναστήριο έχει ήδη συνδρομή.',
  'This gym is not active.': 'Αυτό το γυμναστήριο δεν είναι ενεργό.',
  'This membership has no pending payment.':
    'Αυτή η συνδρομή δεν έχει πληρωμή σε εκκρεμότητα.',
  'This membership starts today.': 'Αυτή η συνδρομή ξεκινά σήμερα.',
  'This month': 'Αυτόν τον μήνα',
  'This product is out of stock.': 'Αυτό το προϊόν δεν είναι διαθέσιμο.',
  'This settles one {{cycle}} period at {{price}}.':
    'Αυτό εξοφλεί μία περίοδο ({{cycle}}) ύψους {{price}}.',
  'This subscription is cancelled.': 'Αυτή η συνδρομή έχει ακυρωθεί.',
  'This verification was already used.':
    'Αυτή η επαλήθευση έχει ήδη χρησιμοποιηθεί.',
  'This week': 'Αυτή την εβδομάδα',
  Time: 'Ώρα',
  Timezone: 'Ζώνη ώρας',
  Tip: 'Συμβουλή',
  To: 'Έως',
  'To date': 'Έως ημερομηνία',
  Today: 'Σήμερα',
  "Today's classes": 'Μαθήματα σήμερα',
  'Too many prices.': 'Πάρα πολλές τιμές.',
  'Too many wrong codes. Start the payment again.':
    'Πάρα πολλοί λανθασμένοι κωδικοί. Ξεκινήστε ξανά την πληρωμή.',
  'Top up': 'Φόρτιση',
  'Total gyms': 'Σύνολο γυμναστηρίων',
  'Total members': 'Σύνολο μελών',
  'Total {{amount}}. Choose how to pay.':
    'Σύνολο {{amount}}. Επιλέξτε τρόπο πληρωμής.',
  'Trainers and instructors you can assign to classes.':
    'Προπονητές και εκπαιδευτές που μπορείτε να αναθέσετε σε μαθήματα.',
  'Training days': 'Ημέρες προπόνησης',
  'Transaction history': 'Ιστορικό συναλλαγών',
  Trialing: 'Δοκιμαστική περίοδος',
  'Triceps pushdown': 'Έκταση τρικεφάλων',
  'Try a different search or filter.':
    'Δοκιμάστε διαφορετική αναζήτηση ή φίλτρο.',
  'Try again': 'Δοκιμάστε ξανά',
  Type: 'Τύπος',
  'United Kingdom': 'Ηνωμένο Βασίλειο',
  Unlimited: 'Απεριόριστο',
  'Unlimited visits': 'Απεριόριστες επισκέψεις',
  'Up next': 'Επόμενα',
  'Update class': 'Ενημέρωση μαθήματος',
  'Update client': 'Ενημέρωση πελάτη',
  'Update closure': 'Ενημέρωση κλεισίματος',
  'Update extra': 'Ενημέρωση έξτρα',
  'Update gym': 'Ενημέρωση γυμναστηρίου',
  'Update gym admin': 'Ενημέρωση διαχειριστή γυμναστηρίου',
  'Update password': 'Ενημέρωση κωδικού',
  'Update product': 'Ενημέρωση προϊόντος',
  'Update program': 'Ενημέρωση προγράμματος',
  'Update staff member': 'Ενημέρωση μέλους προσωπικού',
  'Update subscription': 'Ενημέρωση συνδρομής',
  'Update the password used to sign in to your account.':
    'Ενημερώστε τον κωδικό που χρησιμοποιείτε για να συνδεθείτε στον λογαριασμό σας.',
  'Upload failed.': 'Η μεταφόρτωση απέτυχε.',
  'Upload photos': 'Μεταφόρτωση φωτογραφιών',
  'Upload {{label}}': 'Μεταφόρτωση: {{label}}',
  'Use MM/YY.': 'Χρησιμοποιήστε ΜΜ/ΕΕ.',
  'Use a JPEG, PNG or WebP image.': 'Χρησιμοποιήστε εικόνα JPEG, PNG ή WebP.',
  'Use default': 'Χρήση προεπιλογής',
  'Use the format HH:MM.': 'Χρησιμοποιήστε τη μορφή ΩΩ:ΛΛ.',
  'Valid for (days)': 'Ισχύει για (ημέρες)',
  'Validation failed.': 'Η επικύρωση απέτυχε.',
  'Validation failed. Please check your input.':
    'Η επικύρωση απέτυχε. Ελέγξτε τα στοιχεία που εισαγάγατε.',
  'Verification code': 'Κωδικός επαλήθευσης',
  'Verification code sent.': 'Ο κωδικός επαλήθευσης στάλθηκε.',
  'Verification not found. Start the payment again.':
    'Η επαλήθευση δεν βρέθηκε. Ξεκινήστε ξανά την πληρωμή.',
  'Verify and pay': 'Επαλήθευση και πληρωμή',
  'Verify your payment': 'Επαληθεύστε την πληρωμή σας',
  'View details': 'Προβολή λεπτομερειών',
  'View full exercise': 'Προβολή πλήρους άσκησης',
  'Visa / MC': 'Visa / MC',
  'Visit count cannot be negative.':
    'Ο αριθμός επισκέψεων δεν μπορεί να είναι αρνητικός.',
  'Visit count must be a number.':
    'Ο αριθμός επισκέψεων πρέπει να είναι αριθμός.',
  'Visit count must be a whole number.':
    'Ο αριθμός επισκέψεων πρέπει να είναι ακέραιος αριθμός.',
  'Visit-based': 'Βάσει επισκέψεων',
  'Visit-based plans need at least 1 visit.':
    'Τα πακέτα βάσει επισκέψεων χρειάζονται τουλάχιστον 1 επίσκεψη.',
  Visits: 'Επισκέψεις',
  'Visits included': 'Επισκέψεις που περιλαμβάνονται',
  'Visits remaining': 'Υπόλοιπες επισκέψεις',
  'Waiting for payment': 'Αναμονή πληρωμής',
  'Weekly plans for your members, organized by level.':
    'Εβδομαδιαία προγράμματα για τα μέλη σας, οργανωμένα ανά επίπεδο.',
  'Weekly plans organized by difficulty level.':
    'Εβδομαδιαία προγράμματα οργανωμένα ανά επίπεδο δυσκολίας.',
  'Weekly visits cannot be negative.':
    'Οι εβδομαδιαίες επισκέψεις δεν μπορούν να είναι αρνητικές.',
  'Weekly visits must be a number.':
    'Οι εβδομαδιαίες επισκέψεις πρέπει να είναι αριθμός.',
  'Weekly visits must be a whole number.':
    'Οι εβδομαδιαίες επισκέψεις πρέπει να είναι ακέραιος αριθμός.',
  Weight: 'Βάρος',
  'Weight (kg)': 'Βάρος (kg)',
  'Weight cannot be negative.': 'Το βάρος δεν μπορεί να είναι αρνητικό.',
  'Welcome back': 'Καλώς ήρθατε ξανά',
  'Welcome,': 'Καλώς ήρθατε,',
  'Welcome, {{name}}.': 'Καλώς ήρθατε, {{name}}.',
  'Welcome.': 'Καλώς ήρθατε.',
  'What members can expect from this class.':
    'Τι μπορούν να περιμένουν τα μέλη από αυτό το μάθημα.',
  Women: 'Γυναίκες',
  Workout: 'Προπόνηση',
  'Workout program not found.': 'Το πρόγραμμα προπόνησης δεν βρέθηκε.',
  'Workout programs': 'Προγράμματα προπόνησης',
  Workouts: 'Προπονήσεις',
  Yearly: 'Ετήσιο',
  'You already have a membership waiting for payment confirmation.':
    'Έχετε ήδη μια συνδρομή που περιμένει επιβεβαίωση πληρωμής.',
  'You already have a membership, so this one starts on {{date}}, right after it ends.':
    'Έχετε ήδη μια συνδρομή, οπότε αυτή ξεκινά στις {{date}}, αμέσως μετά τη λήξη της.',
  'You are subscribed: {{plan}}.': 'Έχετε εγγραφεί: {{plan}}.',
  'You are subscribed: {{plan}}. Starts {{start}} and ends {{end}}.':
    'Έχετε εγγραφεί: {{plan}}. Ξεκινά στις {{start}} και λήγει στις {{end}}.',
  'You do not have permission to perform this action.':
    'Δεν έχετε δικαίωμα να εκτελέσετε αυτή την ενέργεια.',
  Your: 'Οι δικοί σας',
  'Your account is not linked to a gym.':
    'Ο λογαριασμός σας δεν συνδέεται με κάποιο γυμναστήριο.',
  'Your balance is too low for this plan.':
    'Το υπόλοιπό σας δεν επαρκεί για αυτό το πακέτο.',
  'Your gym has not published any classes yet.':
    'Το γυμναστήριό σας δεν έχει δημοσιεύσει ακόμη μαθήματα.',
  'Your gym has not set your gender yet. Ask them to update your profile.':
    'Το γυμναστήριό σας δεν έχει ορίσει ακόμη το φύλο σας. Ζητήστε να ενημερώσει το προφίλ σας.',
  'Your membership works at every gym below. Train wherever suits you; the gym records the visit when you check in.':
    'Η συνδρομή σας ισχύει σε κάθε γυμναστήριο παρακάτω. Προπονηθείτε όπου σας βολεύει· το γυμναστήριο καταγράφει την επίσκεψη όταν κάνετε check-in.',
  'Your memberships': 'Οι συνδρομές σας',
  'Your session has expired. Please login again.':
    'Η συνεδρία σας έχει λήξει. Συνδεθείτε ξανά.',
  admins: 'διαχειριστές',
  attendance: 'παρουσίες',
  balance: 'υπόλοιπο',
  'checked in': 'έκανε check-in',
  clients: 'πελάτες',
  closures: 'κλεισίματα',
  configuration: 'ρυθμίσεις',
  'cover photo': 'φωτογραφία εξωφύλλου',
  'e.g. Daily pass': 'π.χ. Ημερήσιο πάσο',
  gyms: 'γυμναστήρια',
  history: 'ιστορικό',
  membership: 'συνδρομή',
  memberships: 'συνδρομές',
  'one view': 'μία εικόνα',
  'payment failed': 'πληρωμή απέτυχε',
  'payment paid': 'πληρωμή εξοφλήθηκε',
  'payment pending': 'πληρωμή σε εκκρεμότητα',
  pending: 'σε εκκρεμότητα',
  'people in the gym now': 'άτομα στο γυμναστήριο τώρα',
  'per term': 'ανά διάρκεια',
  'per week': 'ανά εβδομάδα',
  'person in the gym now': 'άτομο στο γυμναστήριο τώρα',
  photo: 'φωτογραφία',
  products: 'προϊόντα',
  programs: 'προγράμματα',
  'save {{amount}}': 'εξοικονόμηση {{amount}}',
  shop: 'κατάστημα',
  staff: 'προσωπικό',
  subscriptions: 'συνδρομές',
  timetable: 'πρόγραμμα',
  today: 'σήμερα',
  unlimited: 'απεριόριστο',
  'valid 1 day': 'ισχύει 1 ημέρα',
  'valid {{n}} days': 'ισχύει {{n}} ημέρες',
  'with {{name}}': 'με τον/την {{name}}',
  workouts: 'προπονήσεις',
  'your gym': 'το γυμναστήριό σας',
  '{{active}} active / {{inactive}} inactive':
    '{{active}} ενεργά / {{inactive}} ανενεργά',
  '{{amount}} overdue': '{{amount}} εκπρόθεσμα',
  '{{change}}% vs last week':
    '{{change}}% σε σχέση με την προηγούμενη εβδομάδα',
  '{{frequency}}, {{term}}': '{{frequency}}, {{term}}',
  '{{gym}} will stop being billed on {{plan}}. You can reactivate it later.':
    'Το {{gym}} δεν θα χρεώνεται πλέον για το {{plan}}. Μπορείτε να το επανενεργοποιήσετε αργότερα.',
  '{{gym}} — {{price}} due {{date}}': '{{gym}} — {{price}} έως {{date}}',
  '{{left}} of {{total}} visits left':
    'Απομένουν {{left}} από {{total}} επισκέψεις',
  '{{name}} will lose access with {{plan}}. This cannot be undone.':
    'Ο/Η {{name}} θα χάσει την πρόσβαση με το {{plan}}. Δεν μπορεί να αναιρεθεί.',
  '{{name}} will not be able to sign in or check in. Their memberships stay as they are, and you can enable the account again.':
    'Ο/Η {{name}} δεν θα μπορεί να συνδεθεί ή να κάνει check-in. Οι συνδρομές του/της παραμένουν ως έχουν και μπορείτε να ενεργοποιήσετε ξανά τον λογαριασμό.',
  '{{n}} active': '{{n}} ενεργά',
  '{{n}} days': '{{n}} ημέρες',
  '{{n}} days left': 'Απομένουν {{n}} ημέρες',
  '{{n}} in your queue, used one after another':
    '{{n}} στην ουρά σας, χρησιμοποιούνται η μία μετά την άλλη',
  '{{n}} membership(s) ending within 7 days':
    '{{n}} συνδρομή(ές) λήγουν εντός 7 ημερών',
  '{{n}} min ago': 'Πριν από {{n}} λεπτά',
  '{{n}} of {{max}} photos. JPEG, PNG or WebP, up to 5 MB each.':
    '{{n}} από {{max}} φωτογραφίες. JPEG, PNG ή WebP, έως 5 MB η καθεμία.',
  '{{n}} of {{total}} visits left this month':
    'Απομένουν {{n}} από {{total}} επισκέψεις αυτόν τον μήνα',
  '{{n}} payment(s) waiting for confirmation':
    '{{n}} πληρωμή(ές) αναμένουν επιβεβαίωση',
  '{{n}} per day': '{{n}} ανά ημέρα',
  '{{n}} per week': '{{n}} ανά εβδομάδα',
  '{{n}} product(s) running low': '{{n}} προϊόν(τα) σε χαμηλό απόθεμα',
  '{{n}} sessions / week': '{{n}} συνεδρίες / εβδομάδα',
  '{{n}} this month': '{{n}} αυτόν τον μήνα',
  '{{n}} visits': '{{n}} επισκέψεις',
  '{{n}}s rest': '{{n}} δ. ξεκούραση',
  '{{n}}x per week': '{{n}}x την εβδομάδα',
  '{{pastDue}} gym(s) past due': '{{pastDue}} γυμναστήριο(α) εκπρόθεσμα',
  '{{stock}} in stock': '{{stock}} σε απόθεμα',
  '{{term}}, {{frequency}}, price in {{currency}}':
    '{{term}}, {{frequency}}, τιμή σε {{currency}}',
  '{{trialing}} trialing': '{{trialing}} σε δοκιμαστική περίοδο',
  Applicant: 'Αιτών',
  Approve: 'Έγκριση',
  'Approve {{gym}}?': 'Έγκριση του {{gym}};',
  Approved: 'Εγκρίθηκε',
  'Check the details before you decide.':
    'Ελέγξτε τα στοιχεία πριν αποφασίσετε.',
  City: 'Πόλη',
  'City is required.': 'Η πόλη είναι υποχρεωτική.',
  'Contact us for more than 50 locations.':
    'Επικοινωνήστε μαζί μας για περισσότερες από 50 τοποθεσίες.',
  'Enter a whole number.': 'Εισαγάγετε έναν ακέραιο αριθμό.',
  'Enter how many locations you have.': 'Εισαγάγετε πόσες τοποθεσίες έχετε.',
  'Gym owners who register from the landing page show up here.':
    'Οι ιδιοκτήτες γυμναστηρίων που εγγράφονται από την αρχική σελίδα εμφανίζονται εδώ.',
  'Keep it under 1000 characters.': 'Κρατήστε το κάτω από 1000 χαρακτήρες.',
  'Keep it under 500 characters.': 'Κρατήστε το κάτω από 500 χαρακτήρες.',
  Locations: 'Τοποθεσίες',
  'No requests yet': 'Δεν υπάρχουν αιτήματα ακόμη',
  'Number of locations': 'Αριθμός τοποθεσιών',
  'Own a gym?': 'Έχετε γυμναστήριο;',
  'Owners who asked to join the platform. Check them, then approve or reject.':
    'Ιδιοκτήτες που ζήτησαν να ενταχθούν στην πλατφόρμα. Ελέγξτε τους και μετά εγκρίνετε ή απορρίψτε.',
  'Reason (optional)': 'Αιτία (προαιρετικό)',
  'Register your gym': 'Εγγράψτε το γυμναστήριό σας',
  Reject: 'Απόρριψη',
  'Reject this request?': 'Απόρριψη αυτού του αιτήματος;',
  Rejected: 'Απορρίφθηκε',
  'Request approved. The gym and its admin were created.':
    'Το αίτημα εγκρίθηκε. Το γυμναστήριο και ο διαχειριστής του δημιουργήθηκαν.',
  'Request details': 'Λεπτομέρειες αιτήματος',
  'Request rejected.': 'Το αίτημα απορρίφθηκε.',
  Requests: 'Αιτήματα',
  Reviewed: 'Εξετάστηκε',
  'Search by name, email or gym': 'Αναζήτηση με όνομα, email ή γυμναστήριο',
  'Signup request not found.': 'Το αίτημα εγγραφής δεν βρέθηκε.',
  Submitted: 'Υποβλήθηκε',
  'This creates the gym and an admin account for {{name}} ({{email}}). They can sign in right away with the password they chose.':
    'Αυτό δημιουργεί το γυμναστήριο και λογαριασμό διαχειριστή για τον/την {{name}} ({{email}}). Μπορεί να συνδεθεί αμέσως με τον κωδικό που επέλεξε.',
  'This request was already reviewed.': 'Αυτό το αίτημα έχει ήδη εξεταστεί.',
  'Too many attempts. Please try again later.':
    'Πάρα πολλές προσπάθειες. Δοκιμάστε ξανά αργότερα.',
  'You need at least 1 location.': 'Χρειάζεστε τουλάχιστον 1 τοποθεσία.',
  'from gym owners': 'από ιδιοκτήτες γυμναστηρίων',
  '{{name}} will not get an account for {{gym}}.':
    'Ο/Η {{name}} δεν θα αποκτήσει λογαριασμό για το {{gym}}.',
  'A one-time link so this client can set a new password.':
    'Ένας σύνδεσμος μίας χρήσης για να ορίσει αυτός ο πελάτης νέο κωδικό.',
  'A one-time link so this client can set a password and sign in.':
    'Ένας σύνδεσμος μίας χρήσης για να ορίσει αυτός ο πελάτης κωδικό και να συνδεθεί.',
  'Ask your gym for a new one.': 'Ζητήστε ένα νέο από το γυμναστήριό σας.',
  'At least 8 characters, with a number and an uppercase letter.':
    'Τουλάχιστον 8 χαρακτήρες, με έναν αριθμό και ένα κεφαλαίο γράμμα.',
  'Expires {{date}}. Creating a new link cancels this one, and anyone with it can set the password, so share it only with the client.':
    'Λήγει στις {{date}}. Η δημιουργία νέου συνδέσμου ακυρώνει αυτόν, και όποιος τον έχει μπορεί να ορίσει τον κωδικό, γι αυτό μοιραστείτε τον μόνο με τον πελάτη.',
  'Initial Password (optional)': 'Αρχικός κωδικός (προαιρετικό)',
  'Invite link': 'Σύνδεσμος πρόσκλησης',
  'Invite link for {{name}}': 'Σύνδεσμος πρόσκλησης για τον/την {{name}}',
  'Invite pending': 'Πρόσκληση σε εκκρεμότητα',
  'Leave it empty to get an invite link instead, so the client chooses their own password.':
    'Αφήστε το κενό για να πάρετε σύνδεσμο πρόσκλησης, ώστε ο πελάτης να επιλέξει μόνος τον κωδικό του.',
  'Password set. You can sign in now.':
    'Ο κωδικός ορίστηκε. Μπορείτε να συνδεθείτε τώρα.',
  'Reset password link': 'Σύνδεσμος επαναφοράς κωδικού',
  'Send this link or let them scan the QR code. They choose their own password, then sign in. It works once.':
    'Στείλτε αυτόν τον σύνδεσμο ή αφήστε τον να σαρώσει τον κωδικό QR. Επιλέγει δικό του κωδικό και μετά συνδέεται. Λειτουργεί μόνο μία φορά.',
  'Set password': 'Ορισμός κωδικού',
  'Sign in with {{email}} and the password you just chose.':
    'Συνδεθείτε με {{email}} και τον κωδικό που μόλις επιλέξατε.',
  'This client has no login account.':
    'Αυτός ο πελάτης δεν έχει λογαριασμό σύνδεσης.',
  'This invite link is invalid or has expired.':
    'Αυτός ο σύνδεσμος πρόσκλησης δεν είναι έγκυρος ή έχει λήξει.',
  'This link does not work': 'Αυτός ο σύνδεσμος δεν λειτουργεί',
  'You are all set': 'Όλα έτοιμα',
  '{{gym}} invited you. Choose a password to finish.':
    'Το {{gym}} σας κάλεσε. Επιλέξτε έναν κωδικό για να ολοκληρώσετε.',
  'Card payments are not accepted by this gym.':
    'Οι πληρωμές με κάρτα δεν γίνονται δεκτές από αυτό το γυμναστήριο.',
  'Card top-ups are off. Add funds at the gym counter.':
    'Οι φορτίσεις με κάρτα είναι απενεργοποιημένες. Προσθέστε χρήματα στο ταμείο του γυμναστηρίου.',
  'Cash and card are both off, so funds cannot be added. Turn one on in the payment settings.':
    'Τα μετρητά και η κάρτα είναι και τα δύο απενεργοποιημένα, οπότε δεν μπορούν να προστεθούν χρήματα. Ενεργοποιήστε ένα από αυτά στις ρυθμίσεις πληρωμών.',
  'Cash payments are not accepted by this gym.':
    'Οι πληρωμές με μετρητά δεν γίνονται δεκτές από αυτό το γυμναστήριο.',
  'Charged to the card now, so the membership is paid right away. If the client already has a membership running, this one is queued.':
    'Χρεώνεται τώρα στην κάρτα, οπότε η συνδρομή εξοφλείται αμέσως. Αν ο πελάτης έχει ήδη συνδρομή σε ισχύ, αυτή μπαίνει στην ουρά.',
  'Choose how your members can pay at your gym.':
    'Επιλέξτε πώς μπορούν να πληρώνουν τα μέλη σας στο γυμναστήριό σας.',
  'Credit on the account': 'Πίστωση στον λογαριασμό',
  'Keep at least one payment method on.':
    'Κρατήστε ενεργό τουλάχιστον έναν τρόπο πληρωμής.',
  'Members keep credit at your gym and pay memberships and products from it. Turning it off also stops top-ups.':
    'Τα μέλη κρατούν πίστωση στο γυμναστήριό σας και πληρώνουν συνδρομές και προϊόντα με αυτή. Αν την απενεργοποιήσετε, σταματούν και οι φορτίσεις.',
  'Members pay online with a Visa or Mastercard, and staff can take a card at the counter.':
    'Τα μέλη πληρώνουν online με Visa ή Mastercard και το προσωπικό μπορεί να δεχτεί κάρτα στο ταμείο.',
  'Paying from the balance is not accepted by this gym.':
    'Οι πληρωμές από το υπόλοιπο δεν γίνονται δεκτές από αυτό το γυμναστήριο.',
  'Payment settings saved.': 'Οι ρυθμίσεις πληρωμών αποθηκεύτηκαν.',
  'Staff take cash at the counter. Shakes and smoothies are cash only, so they cannot be sold without it.':
    'Το προσωπικό παίρνει μετρητά στο ταμείο. Τα σέικ και τα smoothies πληρώνονται μόνο με μετρητά, οπότε δεν πωλούνται χωρίς αυτά.',
  'Taken from the client balance now. They need enough credit; if the client already has a membership running, this one is queued.':
    'Αφαιρείται τώρα από το υπόλοιπο του πελάτη. Χρειάζεται αρκετή πίστωση· αν ο πελάτης έχει ήδη συνδρομή σε ισχύ, αυτή μπαίνει στην ουρά.',
  'This gym does not use balance credit.':
    'Αυτό το γυμναστήριο δεν χρησιμοποιεί πίστωση λογαριασμού.',
  'Your gym does not take online payments right now. Please pay at the gym counter.':
    'Το γυμναστήριό σας δεν δέχεται online πληρωμές αυτή τη στιγμή. Πληρώστε στο ταμείο του γυμναστηρίου.',
  'Your gym does not take payments from the balance. Pay at the counter.':
    'Το γυμναστήριό σας δεν δέχεται πληρωμές από το υπόλοιπο. Πληρώστε στο ταμείο.',
  'Your gym does not use balance credit.':
    'Το γυμναστήριό σας δεν χρησιμοποιεί πίστωση λογαριασμού.',
  'Your gym does not use balance credit. Turn it on in the payment settings to add funds.':
    'Το γυμναστήριό σας δεν χρησιμοποιεί πίστωση λογαριασμού. Ενεργοποιήστε την στις ρυθμίσεις πληρωμών για να προσθέσετε χρήματα.',
  'Albanian lek (ALL)': 'Αλβανικό λεκ (ALL)',
  Currency: 'Νόμισμα',
  'Currency:': 'Νόμισμα:',
  'Euro (EUR)': 'Ευρώ (EUR)',
  'Pound sterling (GBP)': 'Λίρα στερλίνα (GBP)',
  'Sets the starting language and timezone, and the currency members pay in.':
    'Ορίζει την αρχική γλώσσα και ζώνη ώρας, καθώς και το νόμισμα πληρωμής των μελών.',
  'The country cannot be changed once the gym has prices or payments.':
    'Η χώρα δεν μπορεί να αλλάξει όταν το γυμναστήριο έχει τιμές ή πληρωμές.',
  '+ Add a plan': '+ Προσθήκη πακέτου',
  'A limited-time price for the plans you choose. It replaces the regular price while it is valid.':
    'Μια χρονικά περιορισμένη τιμή για τα πακέτα που επιλέγετε. Αντικαθιστά την κανονική τιμή όσο ισχύει.',
  'A lower price for some plans during a period, for example New Year or a summer price list. Members see the offer next to the regular price.':
    'Χαμηλότερη τιμή για ορισμένα πακέτα για μια περίοδο, για παράδειγμα την Πρωτοχρονιά ή έναν καλοκαιρινό τιμοκατάλογο. Τα μέλη βλέπουν την προσφορά δίπλα στην κανονική τιμή.',
  'A plan can only be in an offer once.':
    'Ένα πακέτο μπορεί να υπάρχει μόνο μία φορά σε μια προσφορά.',
  'Add a plan': 'Προσθήκη πακέτου',
  'Add all plans': 'Προσθήκη όλων των πακέτων',
  'Add at least one plan to the offer.':
    'Προσθέστε τουλάχιστον ένα πακέτο στην προσφορά.',
  'Add the plans this offer applies to.':
    'Προσθέστε τα πακέτα στα οποία ισχύει η προσφορά.',
  'Enter a discount between 1% and 99%.': 'Εισαγάγετε έκπτωση από 1% έως 99%.',
  'Apply discount to selected plans': 'Εφαρμογή έκπτωσης στα επιλεγμένα πακέτα',
  'New plans use this discount. Apply it again to update selected plans, or edit their prices directly.':
    'Τα νέα πακέτα χρησιμοποιούν αυτή την έκπτωση. Εφαρμόστε την ξανά στα επιλεγμένα πακέτα ή αλλάξτε απευθείας τις τιμές.',
  'Create offer': 'Δημιουργία προσφοράς',
  'Delete offer': 'Διαγραφή προσφοράς',
  'Delete {{name}}': 'Διαγραφή του {{name}}',
  'Discount (%)': 'Έκπτωση (%)',
  'Edit Offer': 'Επεξεργασία προσφοράς',
  Ended: 'Έληξε',
  'Members who already bought at the offer price keep it. New purchases pay the regular price.':
    'Τα μέλη που έχουν ήδη αγοράσει με την τιμή της προσφοράς την κρατούν. Οι νέες αγορές πληρώνουν την κανονική τιμή.',
  'New Offer': 'Νέα προσφορά',
  "New Year's Eve": 'Παραμονή Πρωτοχρονιάς',
  'New offer': 'Νέα προσφορά',
  'No offers yet. Create one for a holiday or a season.':
    'Δεν υπάρχουν προσφορές ακόμη. Δημιουργήστε μία για μια γιορτή ή μια εποχή.',
  'Offer created.': 'Η προσφορά δημιουργήθηκε.',
  'Offer deleted.': 'Η προσφορά διαγράφηκε.',
  'Offer name': 'Όνομα προσφοράς',
  'Offer name is required.': 'Το όνομα της προσφοράς είναι υποχρεωτικό.',
  'Offer name is too long.': 'Το όνομα της προσφοράς είναι πολύ μακρύ.',
  'Offer not found.': 'Η προσφορά δεν βρέθηκε.',
  'Offer price ({{currency}})': 'Τιμή προσφοράς ({{currency}})',
  'Offer updated.': 'Η προσφορά ενημερώθηκε.',
  Pause: 'Παύση',
  Paused: 'Σε παύση',
  'Plan no longer available': 'Το πακέτο δεν είναι πλέον διαθέσιμο',
  'Plans in this offer': 'Πακέτα σε αυτή την προσφορά',
  'Price must be greater than 0.': 'Η τιμή πρέπει να είναι μεγαλύτερη από 0.',
  'Regular price {{price}}': 'Κανονική τιμή {{price}}',
  'Remove from offer': 'Αφαίρεση από την προσφορά',
  Resume: 'Συνέχιση',
  Scheduled: 'Προγραμματισμένη',
  'Select a plan.': 'Επιλέξτε ένα πακέτο.',
  'Special offers': 'Ειδικές προσφορές',
  'The offer price must be lower than the regular price.':
    'Η τιμή της προσφοράς πρέπει να είναι χαμηλότερη από την κανονική τιμή.',
  'This day is included.': 'Αυτή η ημέρα περιλαμβάνεται.',
  'Too many plans in one offer.': 'Πάρα πολλά πακέτα σε μία προσφορά.',
  'Update offer': 'Ενημέρωση προσφοράς',
  'Valid from': 'Ισχύει από',
  'Valid until': 'Ισχύει έως',
  'until {{date}}': 'έως {{date}}',
  '{{from}} to {{to}}': '{{from}} έως {{to}}',
  '{{name}}, until {{date}}': '{{name}}, έως {{date}}',
  '{{name}}: {{price}} instead of {{regular}}, until {{date}}.':
    '{{name}}: {{price}} αντί για {{regular}}, έως {{date}}.',
  'Special offer': 'Ειδική προσφορά',
  'Offer colours': 'Χρώματα προσφοράς',
  'Silver & Gold': 'Ασημί και Χρυσό',
  'Emerald & Champagne': 'Σμαραγδί και Σαμπανί',
  'Sapphire & Copper': 'Ζαφειρί και Χάλκινο',
  'Choose an offer palette.': 'Επιλέξτε παλέτα προσφοράς.',
  'Offer palettes require the custom domain add-on.':
    'Οι παλέτες προσφορών απαιτούν το πρόσθετο προσαρμοσμένου τομέα.',
  'Included in this offer': 'Περιλαμβάνονται σε αυτή την προσφορά',
  'Included perk {{number}}': 'Παροχή {{number}}',
  'e.g. Unlimited drinks': 'π.χ. Απεριόριστα ποτά',
  'Remove included perk': 'Αφαίρεση παροχής',
  'Add included perk': 'Προσθήκη παροχής',
  'Included perk cannot be empty.': 'Η παροχή δεν μπορεί να είναι κενή.',
  'Included perk is too long.': 'Η παροχή είναι πολύ μεγάλη.',
  'Too many included perks.': 'Πάρα πολλές παροχές.',
  'Valid {{from}} to {{to}}': 'Ισχύει από {{from}} έως {{to}}',
  'A locker in use cannot be removed.':
    'Ένα ντουλάπι σε χρήση δεν μπορεί να αφαιρεθεί.',
  'Access settings saved.': 'Οι ρυθμίσεις πρόσβασης αποθηκεύτηκαν.',
  'Add Lockers': 'Προσθήκη ντουλαπιών',
  'Add a row of numbered lockers, for example 1 to 60. Numbers that already exist are kept.':
    'Προσθέστε μια σειρά αριθμημένων ντουλαπιών, για παράδειγμα 1 έως 60. Οι αριθμοί που υπάρχουν διατηρούνται.',
  'Add lockers': 'Προσθήκη ντουλαπιών',
  'Add the lockers of your changing room.':
    'Προσθέστε τα ντουλάπια των αποδυτηρίων σας.',
  'All gyms': 'Όλα τα γυμναστήρια',
  'Back in service': 'Ξανά σε λειτουργία',
  Block: 'Αποκλεισμός',
  'Block card': 'Αποκλεισμός κάρτας',
  'Block card {{number}}?': 'Να αποκλειστεί η κάρτα {{number}};',
  Blocked: 'Αποκλεισμένη',
  'Card issued.': 'Η κάρτα εκδόθηκε.',
  'Card not found.': 'Η κάρτα δεν βρέθηκε.',
  'Card updated.': 'Η κάρτα ενημερώθηκε.',
  Cards: 'Κάρτες',
  'Cards & lockers': 'Κάρτες και ντουλάπια',
  'Cards members tap at the door to check in and out.':
    'Κάρτες που τα μέλη πλησιάζουν στην πόρτα για check-in και check-out.',
  'Check in / out': 'Check-in / out',
  'Check in or out a member': 'Check-in ή check-out μέλους',
  'Check members in and out at the desk.':
    'Κάντε check-in και check-out των μελών στη reception.',
  'Check out': 'Check-out',
  'Checked out': 'Έγινε check-out',
  'Checked out at {{time}}': 'Check-out στις {{time}}',
  'Checked out at {{time}} - locker {{locker}} is free':
    'Check-out στις {{time}} - το ντουλάπι {{locker}} είναι ελεύθερο',
  'Each member can get a card that is tapped at the door to check in and out. A member has one active card at a time.':
    'Κάθε μέλος μπορεί να έχει μια κάρτα που πλησιάζει στην πόρτα για check-in και check-out. Ένα μέλος έχει μία ενεργή κάρτα τη φορά.',
  'Enter the first locker number.':
    'Εισάγετε τον αριθμό του πρώτου ντουλαπιού.',
  'Enter the last locker number.':
    'Εισάγετε τον αριθμό του τελευταίου ντουλαπιού.',
  'Enter the locker number.': 'Εισάγετε τον αριθμό του ντουλαπιού.',
  'Enter the member code or card number.':
    'Εισάγετε τον κωδικό μέλους ή τον αριθμό κάρτας.',
  'For example M for M1, M2 in the men changing room.':
    'Για παράδειγμα M για M1, M2 στα αποδυτήρια ανδρών.',
  Free: 'Ελεύθερο',
  'Free my locker': 'Αποδέσμευση του ντουλαπιού μου',
  'From number': 'Από αριθμό',
  'Gym location not found.': 'Η τοποθεσία του γυμναστηρίου δεν βρέθηκε.',
  'In use': 'Σε χρήση',
  'Issue Card': 'Έκδοση κάρτας',
  'Issue a card to a member so they can tap in.':
    'Εκδώστε μια κάρτα σε ένα μέλος για να μπορεί να μπαίνει.',
  'Issue card': 'Έκδοση κάρτας',
  Issued: 'Εκδόθηκε',
  'Lock a locker with your card and its number shows here.':
    'Κλειδώστε ένα ντουλάπι με την κάρτα σας και ο αριθμός του εμφανίζεται εδώ.',
  Locker: 'Ντουλάπι',
  'Locker freed.': 'Το ντουλάπι αποδεσμεύτηκε.',
  'Locker not found.': 'Το ντουλάπι δεν βρέθηκε.',
  'Locker number': 'Αριθμός ντουλαπιού',
  'Locker numbers are whole numbers.':
    'Οι αριθμοί ντουλαπιών είναι ακέραιοι αριθμοί.',
  'Locker numbers cannot be negative.':
    'Οι αριθμοί ντουλαπιών δεν μπορούν να είναι αρνητικοί.',
  'Locker removed.': 'Το ντουλάπι αφαιρέθηκε.',
  'Locker saved.': 'Το ντουλάπι αποθηκεύτηκε.',
  'Locker updated.': 'Το ντουλάπι ενημερώθηκε.',
  'Locker {{number}}': 'Ντουλάπι {{number}}',
  Lockers: 'Ντουλάπια',
  'Lockers added.': 'Τα ντουλάπια προστέθηκαν.',
  'Lockers here are locked with a card: scan the member card.':
    'Τα ντουλάπια εδώ κλειδώνουν με κάρτα: σαρώστε την κάρτα μέλους.',
  'Lockers here are locked with your card. Tap it at the locker.':
    'Τα ντουλάπια εδώ κλειδώνουν με την κάρτα σας. Πλησιάστε την στο ντουλάπι.',
  'Member cards': 'Κάρτες μελών',
  'Member cards are not used at this gym.':
    'Αυτό το γυμναστήριο δεν χρησιμοποιεί κάρτες μελών.',
  'Member cards are turned off.': 'Οι κάρτες μελών είναι απενεργοποιημένες.',
  'My card': 'Η κάρτα μου',
  'My locker': 'Το ντουλάπι μου',
  'No card yet': 'Καμία κάρτα ακόμη',
  'No cards issued yet': 'Δεν έχουν εκδοθεί κάρτες ακόμη',
  'No locker is in use.': 'Κανένα ντουλάπι δεν είναι σε χρήση.',
  'No lockers yet': 'Κανένα ντουλάπι ακόμη',
  'None yet': 'Κανένα ακόμη',
  'Not used when lockers are the same for men and women.':
    'Δεν χρησιμοποιείται όταν τα ντουλάπια είναι ίδια για άντρες και γυναίκες.',
  'Out of service': 'Εκτός λειτουργίας',
  'Prefix (optional)': 'Πρόθεμα (προαιρετικό)',
  'Remove locker': 'Αφαίρεση ντουλαπιού',
  'Remove locker {{number}}': 'Αφαίρεση ντουλαπιού {{number}}',
  'Remove locker {{number}}?': 'Να αφαιρεθεί το ντουλάπι {{number}};',
  'Scan recorded.': 'Η σάρωση καταγράφηκε.',
  "Scan the QR on the member's phone, tap their card or paste their code. The same scan checks them out when they are inside.":
    'Σαρώστε το QR στο κινητό του μέλους, πλησιάστε την κάρτα ή επικολλήστε τον κωδικό. Η ίδια σάρωση κάνει check-out όταν το μέλος είναι μέσα.',
  Scanning: 'Σάρωση',
  'Search cards': 'Αναζήτηση καρτών',
  'Search lockers': 'Αναζήτηση ντουλαπιών',
  'Select a gym location.': 'Επιλέξτε τοποθεσία γυμναστηρίου.',
  'Select a member.': 'Επιλέξτε μέλος.',
  'Select a member...': 'Επιλέξτε μέλος...',
  'Select the member to check out.': 'Επιλέξτε το μέλος για check-out.',
  'Tap a card or paste the member code':
    'Πλησιάστε την κάρτα ή επικολλήστε τον κωδικό μέλους',
  'Tap the card on the reader or type its number. The member can check in and out with it.':
    'Πλησιάστε την κάρτα στον αναγνώστη ή πληκτρολογήστε τον αριθμό. Το μέλος μπορεί να κάνει check-in και check-out με αυτήν.',
  'That card number is already in use.':
    'Αυτός ο αριθμός κάρτας χρησιμοποιείται ήδη.',
  'That locker is already in use.': 'Αυτό το ντουλάπι χρησιμοποιείται ήδη.',
  'That locker number is too high.':
    'Αυτός ο αριθμός ντουλαπιού είναι πολύ μεγάλος.',
  'The card number can only have letters, numbers and dashes.':
    'Ο αριθμός κάρτας μπορεί να έχει μόνο γράμματα, αριθμούς και παύλες.',
  'The card number is too long.': 'Ο αριθμός κάρτας είναι πολύ μεγάλος.',
  'The card number is too short.': 'Ο αριθμός κάρτας είναι πολύ μικρός.',
  'The card stops working at once, for example when it is lost. You can issue a new one.':
    'Η κάρτα σταματά να λειτουργεί αμέσως, για παράδειγμα όταν χαθεί. Μπορείτε να εκδώσετε νέα.',
  'The last number must be the same or after the first.':
    'Ο τελευταίος αριθμός πρέπει να είναι ίδιος ή μετά τον πρώτο.',
  'The locker is deleted from the list.':
    'Το ντουλάπι διαγράφεται από τη λίστα.',
  'The member is not checked in.': 'Το μέλος δεν έχει κάνει check-in.',
  'The prefix can only have letters and numbers.':
    'Το πρόθεμα μπορεί να έχει μόνο γράμματα και αριθμούς.',
  'The prefix is too long.': 'Το πρόθεμα είναι πολύ μεγάλο.',
  'This card is no longer active.': 'Αυτή η κάρτα δεν είναι πια ενεργή.',
  'This client is not checked in.': 'Αυτός ο πελάτης δεν έχει κάνει check-in.',
  'This locker is out of service.': 'Αυτό το ντουλάπι είναι εκτός λειτουργίας.',
  'This member already has an active card. Block it first.':
    'Αυτό το μέλος έχει ήδη ενεργή κάρτα. Αποκλείστε πρώτα εκείνη.',
  'This replaces the member card {{number}}.':
    'Αυτό αντικαθιστά την κάρτα μέλους {{number}}.',
  'To number': 'Έως αριθμό',
  Unblock: 'Άρση αποκλεισμού',
  'Which locker are you using?': 'Ποιο ντουλάπι χρησιμοποιείτε;',
  'You are checked in': 'Έχετε κάνει check-in',
  'You are checked out.': 'Έχετε κάνει check-out.',
  '{{name}} since {{time}}': '{{name}} από τις {{time}}',
  '{{used}} of {{total}} lockers in use':
    '{{used}} από {{total}} ντουλάπια σε χρήση',
  '{{visits}}, {{valid}}': '{{visits}}, {{valid}}',
  "Added to both the men's and the women's changing room, since your gym keeps them the same.":
    'Προστίθεται και στον αντρικό χώρο και στον γυναικείο, αφού το γυμναστήριό σας τους κρατάει ίδιους.',
  'Adding lockers for one changing room adds the same numbers for the other automatically.':
    'Η προσθήκη ντουλαπιών για το ένα αποδυτήριο προσθέτει αυτόματα τους ίδιους αριθμούς και για το άλλο.',
  'Both changing rooms': 'Και τα δύο αποδυτήρια',
  'Changing room': 'Αποδυτήριο',
  'Choose how members get in and lock their lockers.':
    'Επιλέξτε πώς μπαίνουν τα μέλη και πώς κλειδώνουν τα ντουλάπια τους.',
  'Lock lockers with a card': 'Κλείδωμα ντουλαπιών με κάρτα',
  'Locking lockers with a card needs member cards turned on.':
    'Το κλείδωμα με κάρτα απαιτεί ενεργοποιημένες κάρτες μελών.',
  'Men and women': 'Άνδρες και γυναίκες',
  Release: 'Απελευθέρωση',
  'Same lockers for both': 'Ίδια ντουλάπια και για τους δύο',
  'Same prices for both': 'Ίδιες τιμές και για τους δύο',
  'Settings saved.': 'Οι ρυθμίσεις αποθηκεύτηκαν.',
  'Some gyms price men and women differently, or have a different number of lockers for each.':
    'Μερικά γυμναστήρια έχουν διαφορετικές τιμές για άντρες και γυναίκες, ή διαφορετικό αριθμό ντουλαπιών για τον καθένα.',
  'Standard membership prices are shared between men and women instead of set separately.':
    'Οι κανονικές τιμές μοιράζονται μεταξύ ανδρών και γυναικών, αντί να ορίζονται ξεχωριστά.',
  'The locker is locked and opened with the member card, so the card number is sent when a locker is taken. Turn it off for lockers with a key or padlock, where the member notes the locker number themselves.':
    'Το ντουλάπι κλειδώνει και ανοίγει με την κάρτα μέλους, οπότε ο αριθμός κάρτας στέλνεται όταν παίρνεται ντουλάπι. Απενεργοποιήστε το για ντουλάπια με κλειδί ή λουκέτο, όπου το μέλος σημειώνει τον αριθμό μόνο του.',
  "This gym has separate lockers for men and women; set this member's gender first.":
    'Αυτό το γυμναστήριο έχει ξεχωριστά ντουλάπια για άντρες και γυναίκες· ορίστε πρώτα το φύλο αυτού του μέλους.',
  Access: 'Πρόσβαση',
  'Member cards for the door, and the lockers of your changing room.':
    'Κάρτες μελών για την πόρτα, και τα ντουλάπια του αποδυτηρίου σας.',
  'Open settings': 'Άνοιγμα ρυθμίσεων',
  'Payment and access settings for your gym.':
    'Ρυθμίσεις πληρωμών και πρόσβασης για το γυμναστήριό σας.',
  Section: 'Ενότητα',
  'Dev only: fill a test number, as a reader would type it':
    'Μόνο για ανάπτυξη: συμπληρώνει έναν δοκιμαστικό αριθμό, όπως θα έκανε ένας αναγνώστης',
  'Dev only: simulate a reader': 'Μόνο για ανάπτυξη: προσομοίωση αναγνώστη',
  'Pick a member to simulate their tap...':
    'Επιλέξτε ένα μέλος για να προσομοιώσετε το πλήσιμό του...',
  'Simulate a tap': 'Προσομοίωση πλήσιμου',
  'Simulate tap': 'Προσομοίωση πλήσιμου',
  '{{name}} (has a card)': '{{name}} (έχει κάρτα)',
  '{{name}} (no card, uses their QR code)':
    '{{name}} (χωρίς κάρτα, χρησιμοποιεί QR)',
  Settings: 'Ρυθμίσεις',
  '← Back to home': '← Επιστροφή στην αρχική',
  // Texts of the mobile app.
  '1 person in the gym now': '1 άτομο στο γυμναστήριο τώρα',
  'AVAILABLE CREDIT': 'ΔΙΑΘΕΣΙΜΗ ΠΙΣΤΩΣΗ',
  'Addresses, directions and phone numbers':
    'Διευθύνσεις, οδηγίες και τηλέφωνα',
  Appearance: 'Εμφάνιση',
  'Bank transfer': 'Τραπεζική μεταφορά',
  'CHECK-IN PASS': 'ΚΩΔΙΚΟΣ ΕΙΣΟΔΟΥ',
  'CURRENT MEMBERSHIP': 'ΤΡΕΧΟΥΣΑ ΣΥΝΔΡΟΜΗ',
  Call: 'Κλήση',
  'Cannot reach the gym server. Check your connection and try again.':
    'Δεν είναι δυνατή η σύνδεση με τον διακομιστή του γυμναστηρίου. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.',
  'Charged now, after you confirm with a code.':
    'Χρεώνεται άμεσα, αφού επιβεβαιώσετε με κωδικό.',
  'Check-in': 'Check-in',
  'Checked on your phone. Only the card brand and the last 4 digits are sent; this demo does not charge a real card.':
    'Ελέγχεται στο κινητό σας. Αποστέλλονται μόνο η εταιρεία της κάρτας και τα τελευταία 4 ψηφία· αυτό το demo δεν χρεώνει πραγματική κάρτα.',
  'Credit can pay for memberships and products at your gym.':
    'Η πίστωση μπορεί να πληρώσει συνδρομές και προϊόντα στο γυμναστήριό σας.',
  'Credit, top-ups and payments': 'Πίστωση, φορτίσεις και πληρωμές',
  'Daily passes, visit packs and personal training.':
    'Ημερήσιες είσοδοι, πακέτα επισκέψεων και προσωπική προπόνηση.',
  Dark: 'Σκούρο',
  'Demo mode: no SMS is sent. Your code is {{code}}.':
    'Λειτουργία demo: δεν στέλνεται SMS. Ο κωδικός σας είναι {{code}}.',
  Directions: 'Οδηγίες',
  'Do you want to sign out of this phone?':
    'Θέλετε να αποσυνδεθείτε από αυτό το κινητό;',
  'Enter the {{n}}-digit code to confirm the payment.':
    'Εισαγάγετε τον κωδικό {{n}} ψηφίων για να επιβεβαιώσετε την πληρωμή.',
  'Every check-in and check-out': 'Κάθε check-in και check-out',
  'Fill in the demo code': 'Συμπλήρωση κωδικού demo',
  'Forgot your password? Ask your gym for a new invite link.':
    'Ξεχάσατε τον κωδικό σας; Ζητήστε από το γυμναστήριο νέο σύνδεσμο πρόσκλησης.',
  'Gym locations': 'Τοποθεσίες γυμναστηρίου',
  'Hi, {{name}}': 'Γεια σας, {{name}}',
  'Hide password': 'Απόκρυψη κωδικού',
  'How often do you train?': 'Πόσο συχνά προπονείστε;',
  Inside: 'Μέσα',
  Light: 'Φωτεινό',
  'MY CARD': 'Η ΚΑΡΤΑ ΜΟΥ',
  'MY LOCKER': 'ΤΟ ΝΤΟΥΛΑΠΙ ΜΟΥ',
  'My memberships': 'Οι συνδρομές μου',
  'My visits': 'Οι επισκέψεις μου',
  'No classes on {{day}}': 'Δεν υπάρχουν μαθήματα: {{day}}',
  'No locations yet': 'Δεν υπάρχουν τοποθεσίες ακόμη',
  'No plans available': 'Δεν υπάρχουν διαθέσιμα πλάνα',
  'No programs yet': 'Δεν υπάρχουν προγράμματα ακόμη',
  'No visits yet': 'Δεν υπάρχουν επισκέψεις ακόμη',
  'Paid {{amount}}': 'Πληρώθηκαν {{amount}}',
  'Payment verified. Your balance is updated.':
    'Η πληρωμή επαληθεύτηκε. Το υπόλοιπό σας ενημερώθηκε.',
  'Pick another day to see the timetable.':
    'Επιλέξτε άλλη ημέρα για να δείτε το πρόγραμμα.',
  'Please try again.': 'Δοκιμάστε ξανά.',
  Profile: 'Προφίλ',
  Programs: 'Προγράμματα',
  Purchase: 'Αγορά',
  Refund: 'Επιστροφή χρημάτων',
  'Same as phone': 'Όπως το κινητό',
  'Save {{n}}%': 'Εξοικονομήστε {{n}}%',
  'Scan your code or tap your card at reception.':
    'Σαρώστε τον κωδικό σας ή πλησιάστε την κάρτα στη ρεσεψιόν.',
  'Show password': 'Εμφάνιση κωδικού',
  'Show this code at reception. It works without mobile data.':
    'Δείξτε αυτόν τον κωδικό στη ρεσεψιόν. Λειτουργεί χωρίς δεδομένα κινητής.',
  'Sign in with the account your gym created for you.':
    'Συνδεθείτε με τον λογαριασμό που δημιούργησε για εσάς το γυμναστήριο.',
  'Sign-in failed.': 'Η σύνδεση απέτυχε.',
  'Sign-in failed. Please try again.': 'Η σύνδεση απέτυχε. Δοκιμάστε ξανά.',
  'Something went wrong': 'Κάτι πήγε στραβά',
  'THIS WEEK': 'ΑΥΤΗ ΤΗΝ ΕΒΔΟΜΑΔΑ',
  'Tap a price to subscribe with your credit or card.':
    'Πατήστε μια τιμή για να εγγραφείτε με πίστωση ή κάρτα.',
  'This app is for gym members. Gym owners and staff sign in on the web app.':
    'Αυτή η εφαρμογή είναι για μέλη του γυμναστηρίου. Οι ιδιοκτήτες και το προσωπικό συνδέονται από την web εφαρμογή.',
  'Too many attempts. Please wait and try again.':
    'Πάρα πολλές προσπάθειες. Περιμένετε και δοκιμάστε ξανά.',
  'Top up your balance': 'Φορτίστε το υπόλοιπό σας',
  'Top-up': 'Φόρτιση',
  'Top-ups, memberships and purchases show up here.':
    'Φορτίσεις, συνδρομές και αγορές εμφανίζονται εδώ.',
  Training: 'Προπόνηση',
  'Use at least 8 characters with a capital letter and a number.':
    'Χρησιμοποιήστε τουλάχιστον 8 χαρακτήρες με ένα κεφαλαίο γράμμα και έναν αριθμό.',
  'Version {{version}}': 'Έκδοση {{version}}',
  'Waiting for payment to be confirmed': 'Αναμονή επιβεβαίωσης πληρωμής',
  'We could not reach the gym server. Check your connection and try again.':
    'Δεν καταφέραμε να συνδεθούμε με τον διακομιστή του γυμναστηρίου. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.',
  Welcome: 'Καλώς ήρθατε',
  'Workout programs and the weekly class timetable.':
    'Προγράμματα προπόνησης και εβδομαδιαίο πρόγραμμα μαθημάτων.',
  'You are checked in. Enjoy your workout!':
    'Έχετε κάνει check-in. Καλή προπόνηση!',
  'You are checked out. See you next time!':
    'Έχετε κάνει check-out. Τα λέμε την επόμενη φορά!',
  'You are offline. Your pass still works; card and locker details load when you are back online.':
    'Είστε εκτός σύνδεσης. Ο κωδικός σας λειτουργεί κανονικά· τα στοιχεία κάρτας και ντουλαπιού φορτώνονται όταν επανέλθετε online.',
  'You have a membership waiting for payment. Pay at the gym counter before buying another.':
    'Έχετε μια συνδρομή που περιμένει πληρωμή. Πληρώστε στο ταμείο του γυμναστηρίου πριν αγοράσετε άλλη.',
  'You have no active membership, so check-in will be refused. Choose a plan in the Membership tab.':
    'Δεν έχετε ενεργή συνδρομή, οπότε το check-in θα απορριφθεί. Επιλέξτε πλάνο στην καρτέλα Συνδρομή.',
  'You will add {{amount}}.': 'Θα προσθέσετε {{amount}}.',
  'Your check-in QR code': 'Ο κωδικός QR εισόδου σας',
  'Your check-ins will show up here after your first workout.':
    'Τα check-in σας θα εμφανιστούν εδώ μετά την πρώτη προπόνηση.',
  'Your gym has not added its addresses.':
    'Το γυμναστήριό σας δεν έχει προσθέσει ακόμη διευθύνσεις.',
  'Your gym has not published any workout programs.':
    'Το γυμναστήριό σας δεν έχει δημοσιεύσει ακόμη προγράμματα προπόνησης.',
  'Your pass could not be loaded. Connect to the internet once to save it on this phone.':
    'Δεν ήταν δυνατή η φόρτωση του κωδικού σας. Συνδεθείτε στο διαδίκτυο μία φορά για να αποθηκευτεί σε αυτό το κινητό.',
  'Your session has expired. Please sign in again.':
    'Η συνεδρία σας έχει λήξει. Συνδεθείτε ξανά.',
  trained: 'προπονήθηκε',
  'until {{time}}': 'έως {{time}}',
  '{{name}} until {{date}}': '{{name}} έως {{date}}',
  '{{n}} of {{total}} visits left': 'Απομένουν {{n}} από {{total}} επισκέψεις',
  '{{n}} people in the gym now': '{{n}} άτομα στο γυμναστήριο τώρα',
  '{{n}} visits remaining': '{{n}} επισκέψεις απομένουν',
  'Check-in history': 'Ιστορικό check-in',
  'Days you checked in are highlighted.':
    'Οι ημέρες που κάνατε check-in επισημαίνονται.',
  'Previous month': 'Προηγούμενος μήνας',
  'Next month': 'Επόμενος μήνας',
  '1 day with a check-in': '1 ημέρα με check-in',
  '{{n}} days with a check-in': '{{n}} ημέρες με check-in',
  Apply: 'Εφαρμογή',
  '{{gym}} already added you as a member.':
    'Το {{gym}} σε έχει ήδη προσθέσει ως μέλος.',
  '{{gym}} already added you as a member. Ask them for your invite link or QR code to set your password.':
    'Το {{gym}} σε έχει ήδη προσθέσει ως μέλος. Ζήτησε τον σύνδεσμο πρόσκλησης ή τον κωδικό QR για να ορίσεις τον κωδικό πρόσβασής σου.',
  'Already have an account?': 'Έχεις ήδη λογαριασμό;',
  'An account with this email already exists. Sign in instead.':
    'Υπάρχει ήδη λογαριασμός με αυτό το email. Συνδέσου.',
  Change: 'Αλλαγή',
  'Choose a gym.': 'Επίλεξε ένα γυμναστήριο.',
  Community: 'Κοινότητα',
  'Create a new join link?': 'Να δημιουργηθεί νέος σύνδεσμος εγγραφής;',
  'Create account': 'Δημιουργία λογαριασμού',
  'Create an account': 'Δημιούργησε λογαριασμό',
  'Create an account without a gym': 'Δημιούργησε λογαριασμό χωρίς γυμναστήριο',
  'Create new link': 'Δημιουργία νέου συνδέσμου',
  'Create your account': 'Δημιούργησε τον λογαριασμό σου',
  'Creating account': 'Δημιουργείται ο λογαριασμός',
  'Demo mode: no email is sent. Your code is {{code}}.':
    'Λειτουργία επίδειξης: δεν στέλνεται email. Ο κωδικός σου είναι {{code}}.',
  'Enter the 6-digit code.': 'Εισήγαγε τον 6ψήφιο κωδικό.',
  'Fill in the client details. The client chooses their own password with the invite link you get next.':
    'Συμπλήρωσε τα στοιχεία του πελάτη. Ο πελάτης επιλέγει μόνος του τον κωδικό πρόσβασής του με τον σύνδεσμο πρόσκλησης που θα λάβεις στη συνέχεια.',
  'Find a gym': 'Βρες γυμναστήριο',
  'Find your': 'Βρες το',
  'First name': 'Όνομα',
  'First name is required.': 'Το όνομα είναι υποχρεωτικό.',
  gym: 'γυμναστήριό σου',
  'Join link': 'Σύνδεσμος εγγραφής',
  'Join link for new members': 'Σύνδεσμος εγγραφής για νέα μέλη',
  'Join the community, then browse gyms and choose where to start.':
    'Μπες στην κοινότητα, μετά δες τα γυμναστήρια και επίλεξε από πού θα ξεκινήσεις.',
  'New join link created. The old one no longer works.':
    'Δημιουργήθηκε νέος σύνδεσμος εγγραφής. Ο παλιός δεν λειτουργεί πια.',
  'New member?': 'Νέο μέλος;',
  'Open {{from}} to {{to}}': 'Ανοιχτά από {{from}} έως {{to}}',
  'Password set. You are signed in.': 'Ο κωδικός ορίστηκε. Έχεις συνδεθεί.',
  'Put this QR code at the front desk or send the link. Anyone who opens it can sign up as a member of your gym. It does not expire.':
    'Βάλε αυτόν τον κωδικό QR στη reception ή στείλε τον σύνδεσμο. Όποιος τον ανοίξει μπορεί να εγγραφεί ως μέλος του γυμναστηρίου σου. Δεν λήγει.',
  'Start at {{gym}}?': 'Να ξεκινήσεις στο {{gym}};',
  'Start here': 'Ξεκίνα εδώ',
  Surname: 'Επώνυμο',
  'Surname is required.': 'Το επώνυμο είναι υποχρεωτικό.',
  'The code is wrong or has expired.': 'Ο κωδικός είναι λάθος ή έχει λήξει.',
  'The current link and QR code stop working. Print or share the new one instead.':
    'Ο τρέχων σύνδεσμος και ο κωδικός QR θα σταματήσουν να λειτουργούν. Εκτύπωσε ή μοιράσου τον νέο.',
  'This join link is invalid or no longer active.':
    'Αυτός ο σύνδεσμος εγγραφής δεν είναι έγκυρος ή δεν είναι πια ενεργός.',
  'You already belong to a gym.': 'Ανήκεις ήδη σε γυμναστήριο.',
  'You are joining {{gym}}.': 'Εγγράφεσαι στο {{gym}}.',
  'You are not a member of a gym yet. Look at the gyms below and choose where to start.':
    'Δεν είσαι ακόμα μέλος γυμναστηρίου. Δες τα γυμναστήρια παρακάτω και επίλεξε από πού θα ξεκινήσεις.',
  'You become a member of this gym with the details you signed up with. You can then buy a membership and check in.':
    'Γίνεσαι μέλος αυτού του γυμναστηρίου με τα στοιχεία που έδωσες στην εγγραφή. Μετά μπορείς να αγοράσεις συνδρομή και να κάνεις check-in.',
  'You joined the gym.': 'Μπήκες στο γυμναστήριο.',
  'Your account is ready.': 'Ο λογαριασμός σου είναι έτοιμος.',
  'Gym join code or link (optional)':
    'Κωδικός ή σύνδεσμος εγγραφής του γυμναστηρίου (προαιρετικό)',
  'Paste the link or code your gym gave you.':
    'Επικόλλησε τον σύνδεσμο ή τον κωδικό που σου έδωσε το γυμναστήριο.',
  'All countries': 'Όλες οι χώρες',
  'Change details': 'Αλλαγή στοιχείων',
  'No gyms in {{country}} yet. Try another country.':
    'Δεν υπάρχουν ακόμα γυμναστήρια στη χώρα {{country}}. Δοκίμασε άλλη χώρα.',
  'Show all countries': 'Εμφάνιση όλων των χωρών',
  'We sent a 6-digit code to {{email}}.':
    'Στείλαμε έναν 6ψήφιο κωδικό στο {{email}}.',
  'The code expires in {{seconds}} seconds.':
    'Ο κωδικός λήγει σε {{seconds}} δευτερόλεπτα.',
  'The code has expired.': 'Ο κωδικός έχει λήξει.',
  'Verify email': 'Επαλήθευση email',
  'Please wait a moment before asking for a new code.':
    'Περίμενε λίγο πριν ζητήσεις νέο κωδικό.',
  'Email is not available right now. Please try again later.':
    'Το email δεν είναι διαθέσιμο αυτή τη στιγμή. Δοκίμασε ξανά αργότερα.',
  'Invite email sent.': 'Το email πρόσκλησης στάλθηκε.',
  'Or send the link to {{email}}.': 'Ή στείλε τον σύνδεσμο στο {{email}}.',
  'Send again': 'Αποστολή ξανά',
  'Send by email': 'Αποστολή με email',
  'Sent to {{email}}.': 'Στάλθηκε στο {{email}}.',
  'Gym shop': 'Κατάστημα γυμναστηρίου',
  'Buy {{name}}?': 'Αγορά {{name}};',
  'Choose your primary gym': 'Επίλεξε το κύριο γυμναστήριό σου',
  'Could not load your gyms. Please try again.':
    'Δεν φορτώθηκαν τα γυμναστήριά σου. Δοκίμασε ξανά.',
  'Decide later': 'Απόφαση αργότερα',
  'Gym #{{rank}}': 'Γυμναστήριο #{{rank}}',
  'My subscriptions': 'Οι συνδρομές μου',
  'No active membership': 'Καμία ενεργή συνδρομή',
  'Now showing this gym.': 'Εμφανίζεται τώρα αυτό το γυμναστήριο.',
  Order: 'Σειρά',
  'Order of {{gym}}': 'Σειρά του {{gym}}',
  Primary: 'Κύριο',
  Secondary: 'Δευτερεύον',
  'Set as primary': 'Ορισμός ως κύριο',
  'Show this gym': 'Εμφάνιση αυτού του γυμναστηρίου',
  'Showing now': 'Εμφανίζεται',
  Third: 'Τρίτο',
  'You are a member of several gyms. Which one do you want to show as your primary gym? You can change it any time in My subscriptions.':
    'Είσαι μέλος σε περισσότερα γυμναστήρια. Ποιο θέλεις να εμφανίζεται ως κύριο γυμναστήριο; Μπορείς να το αλλάξεις οποτεδήποτε στις Οι συνδρομές μου.',
  'You are not a member of that gym.':
    'Δεν είσαι μέλος αυτού του γυμναστηρίου.',
  'Your gyms and memberships. Show the gym you want to see, and choose which one is primary.':
    'Τα γυμναστήριά σου και οι συνδρομές σου. Εμφάνισε το γυμναστήριο που θέλεις να βλέπεις και διάλεξε ποιο είναι το κύριο.',
  'Your gyms were reordered.': 'Η σειρά των γυμναστηρίων σου άλλαξε.',
  'Your gyms, switch and set your primary gym':
    'Τα γυμναστήριά σου: άλλαξε και όρισε το κύριο',
  'Your primary gym is set.': 'Το κύριο γυμναστήριο ορίστηκε.',
  '{{plan}} starts {{date}}': '{{plan}} ξεκινά στις {{date}}',
  '{{plan}} until {{date}}': '{{plan}} έως {{date}}',
  'The server answered in an unexpected way. Check that the app points to the gym server.':
    'Ο διακομιστής απάντησε απροσδόκητα. Έλεγξε ότι η εφαρμογή συνδέεται με τον διακομιστή του γυμναστηρίου.',
  'No programs for this level.':
    'Δεν υπάρχουν προγράμματα για αυτό το επίπεδο.',
  'A different account already belongs to this gym.':
    'Ένας άλλος λογαριασμός ανήκει ήδη σε αυτό το γυμναστήριο.',
  'Choose a gym before exploring others.':
    'Επίλεξε ένα γυμναστήριο πριν εξερευνήσεις άλλα.',
  'Explore gyms': 'Εξερεύνησε γυμναστήρια',
  'All cities': 'Όλες οι πόλεις',
  'Search cities': 'Αναζήτηση πόλεων',
  'No cities match your search.':
    'Καμία πόλη δεν ταιριάζει στην αναζήτησή σου.',
  'Find another gym in your country': 'Βρες άλλο γυμναστήριο στη χώρα σου',
  'Gym added. Choose a membership to subscribe.':
    'Το γυμναστήριο προστέθηκε. Επίλεξε συνδρομή.',
  'Gym not found in your country.': 'Δεν βρέθηκε γυμναστήριο στη χώρα σου.',
  'Join and view plans': 'Εγγραφή και προβολή προγραμμάτων',
  'Join {{gym}}?': 'Να εγγραφείς στο {{gym}};',
  'No other gyms are available in your country right now.':
    'Δεν υπάρχουν άλλα διαθέσιμα γυμναστήρια στη χώρα σου αυτή τη στιγμή.',
  'No other gyms in {{city}}. Try another city.':
    'Δεν υπάρχουν άλλα γυμναστήρια στην πόλη {{city}}. Δοκίμασε άλλη πόλη.',
  'Other gyms in {{country}}. Join one to see its membership plans.':
    'Άλλα γυμναστήρια στη χώρα {{country}}. Εγγράψου σε ένα για να δεις τις συνδρομές του.',
  'You already belong to this gym.': 'Είσαι ήδη μέλος αυτού του γυμναστηρίου.',
  'Your account will be added to this gym. Memberships and balances stay separate for each gym.':
    'Ο λογαριασμός σου θα προστεθεί σε αυτό το γυμναστήριο. Οι συνδρομές και τα υπόλοιπα παραμένουν ξεχωριστά ανά γυμναστήριο.',
};
