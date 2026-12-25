import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

const NAMES: [string, string, string][] = [
  ['الرَّحْمَنُ', 'Ar-Rahman', 'The Most Merciful'], ['الرَّحِيمُ', 'Ar-Raheem', 'The Most Compassionate'], ['الْمَلِكُ', 'Al-Malik', 'The King'],
  ['الْقُدُّوسُ', 'Al-Quddus', 'The Most Holy'], ['السَّلاَمُ', 'As-Salam', 'The Source of Peace'], ['الْمُؤْمِنُ', "Al-Mu'min", 'The Granter of Security'],
  ['الْمُهَيْمِنُ', 'Al-Muhaymin', 'The Guardian'], ['الْعَزِيزُ', "Al-'Aziz", 'The Almighty'], ['الْجَبَّارُ', 'Al-Jabbar', 'The Compeller'],
  ['الْمُتَكَبِّرُ', 'Al-Mutakabbir', 'The Supreme'], ['الْخَالِقُ', 'Al-Khaliq', 'The Creator'], ['الْبَارِئُ', "Al-Bari'", 'The Originator'],
  ['الْمُصَوِّرُ', 'Al-Musawwir', 'The Fashioner'], ['الْغَفَّارُ', 'Al-Ghaffar', 'The Ever-Forgiving'], ['الْقَهَّارُ', 'Al-Qahhar', 'The Subduer'],
  ['الْوَهَّابُ', 'Al-Wahhab', 'The Bestower'], ['الرَّزَّاقُ', 'Ar-Razzaq', 'The Provider'], ['الْفَتَّاحُ', 'Al-Fattah', 'The Opener'],
  ['الْعَلِيمُ', "Al-'Alim", 'The All-Knowing'], ['الْقَابِضُ', 'Al-Qabid', 'The Withholder'], ['الْبَاسِطُ', 'Al-Basit', 'The Extender'],
  ['الْخَافِضُ', 'Al-Khafid', 'The Reducer'], ['الرَّافِعُ', "Ar-Rafi'", 'The Exalter'], ['الْمُعِزُّ', "Al-Mu'izz", 'The Honourer'],
  ['المُذِلُّ', 'Al-Mudhill', 'The Humiliator'], ['السَّمِيعُ', "As-Sami'", 'The All-Hearing'], ['الْبَصِيرُ', 'Al-Basir', 'The All-Seeing'],
  ['الْحَكَمُ', 'Al-Hakam', 'The Judge'], ['الْعَدْلُ', "Al-'Adl", 'The Utterly Just'], ['اللَّطِيفُ', 'Al-Latif', 'The Subtle One'],
  ['الْخَبِيرُ', 'Al-Khabir', 'The All-Aware'], ['الْحَلِيمُ', 'Al-Halim', 'The Forbearing'], ['الْعَظِيمُ', "Al-'Azim", 'The Magnificent'],
  ['الْغَفُورُ', 'Al-Ghafur', 'The All-Forgiving'], ['الشَّكُورُ', 'Ash-Shakur', 'The Appreciative'], ['الْعَلِيُّ', "Al-'Aliyy", 'The Most High'],
  ['الْكَبِيرُ', 'Al-Kabir', 'The Most Great'], ['الْحَفِيظُ', 'Al-Hafiz', 'The Preserver'], ['المُقيِت', 'Al-Muqit', 'The Sustainer'],
  ['الْحسِيبُ', 'Al-Hasib', 'The Reckoner'], ['الْجَلِيلُ', 'Al-Jalil', 'The Majestic'], ['الْكَرِيمُ', 'Al-Karim', 'The Most Generous'],
  ['الرَّقِيبُ', 'Ar-Raqib', 'The Watchful'], ['الْمُجِيبُ', 'Al-Mujib', 'The Responsive'], ['الْوَاسِعُ', "Al-Wasi'", 'The All-Encompassing'],
  ['الْحَكِيمُ', 'Al-Hakim', 'The All-Wise'], ['الْوَدُودُ', 'Al-Wadud', 'The Most Loving'], ['الْمَجِيدُ', 'Al-Majid', 'The Glorious'],
  ['الْبَاعِثُ', "Al-Ba'ith", 'The Resurrector'], ['الشَّهِيدُ', 'Ash-Shahid', 'The Witness'], ['الْحَقُّ', 'Al-Haqq', 'The Truth'],
  ['الْوَكِيلُ', 'Al-Wakil', 'The Trustee'], ['الْقَوِيُّ', 'Al-Qawiyy', 'The All-Strong'], ['الْمَتِينُ', 'Al-Matin', 'The Firm'],
  ['الْوَلِيُّ', 'Al-Waliyy', 'The Protecting Friend'], ['الْحَمِيدُ', 'Al-Hamid', 'The Praiseworthy'], ['الْمُحْصِي', 'Al-Muhsi', 'The Accounter'],
  ['الْمُبْدِئُ', "Al-Mubdi'", 'The Originator'], ['الْمُعِيدُ', "Al-Mu'id", 'The Restorer'], ['الْمُحْيِي', 'Al-Muhyi', 'The Giver of Life'],
  ['اَلْمُمِيتُ', 'Al-Mumit', 'The Bringer of Death'], ['الْحَيُّ', 'Al-Hayy', 'The Ever-Living'], ['الْقَيُّومُ', 'Al-Qayyum', 'The Self-Subsisting'],
  ['الْوَاجِدُ', 'Al-Wajid', 'The Perceiver'], ['الْمَاجِدُ', 'Al-Majid', 'The Illustrious'], ['الْواحِدُ', 'Al-Wahid', 'The One'],
  ['اَلاَحَدُ', 'Al-Ahad', 'The Unique'], ['الصَّمَدُ', 'As-Samad', 'The Eternal Refuge'], ['الْقَادِرُ', 'Al-Qadir', 'The Capable'],
  ['الْمُقْتَدِرُ', 'Al-Muqtadir', 'The Omnipotent'], ['الْمُقَدِّمُ', 'Al-Muqaddim', 'The Expediter'], ['الْمُؤَخِّرُ', "Al-Mu'akhkhir", 'The Delayer'],
  ['الأوَّلُ', 'Al-Awwal', 'The First'], ['الآخِرُ', 'Al-Akhir', 'The Last'], ['الظَّاهِرُ', 'Az-Zahir', 'The Manifest'],
  ['الْبَاطِنُ', 'Al-Batin', 'The Hidden'], ['الْوَالِي', 'Al-Wali', 'The Governor'], ['الْمُتَعَالِي', "Al-Muta'ali", 'The Most Exalted'],
  ['الْبَرُّ', 'Al-Barr', 'The Source of Goodness'], ['التَّوَابُ', 'At-Tawwab', 'The Accepter of Repentance'], ['الْمُنْتَقِمُ', 'Al-Muntaqim', 'The Avenger'],
  ['العَفُوُّ', "Al-'Afuww", 'The Pardoner'], ['الرَّؤُوفُ', "Ar-Ra'uf", 'The Most Kind'], ['مَالِكُ الْمُلْكِ', 'Malik-ul-Mulk', 'Owner of All Sovereignty'],
  ['ذُوالْجَلاَلِ وَالإكْرَامِ', 'Dhul-Jalali wal-Ikram', 'Lord of Majesty and Generosity'], ['الْمُقْسِطُ', 'Al-Muqsit', 'The Equitable'], ['الْجَامِعُ', "Al-Jami'", 'The Gatherer'],
  ['الْغَنِيُّ', 'Al-Ghaniyy', 'The Self-Sufficient'], ['الْمُغْنِي', 'Al-Mughni', 'The Enricher'], ['اَلْمَانِعُ', "Al-Mani'", 'The Preventer'],
  ['الضَّارَّ', 'Ad-Darr', 'The Distresser'], ['النَّافِعُ', "An-Nafi'", 'The Benefactor'], ['النُّورُ', 'An-Nur', 'The Light'],
  ['الْهَادِي', 'Al-Hadi', 'The Guide'], ['الْبَدِيعُ', "Al-Badi'", 'The Incomparable'], ['اَلْبَاقِي', 'Al-Baqi', 'The Everlasting'],
  ['الْوَارِثُ', 'Al-Warith', 'The Inheritor'], ['الرَّشِيدُ', 'Ar-Rashid', 'The Guide to the Right Path'], ['الصَّبُورُ', 'As-Sabur', 'The Most Patient'],
];

export default function NamesOfAllah() {
  const [q, setQ] = useState('');
  const list = NAMES.map((n, i) => ({ n, i })).filter(({ n }) => !q || n.join(' ').toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="names-bg rounded-2xl border-[3px] border-primary p-4 -mx-1 space-y-4">
      <div className="text-center space-y-1">
        <h2 className="font-arabic text-4xl font-bold glow-gold">أسماء الله الحسنى</h2>
        <p className="text-xs uppercase tracking-[0.3em] text-primary">The 99 Beautiful Names of Allah</p>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" strokeWidth={1.5} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a name…" className="w-full h-10 rounded-full bg-black/70 border-2 border-primary/60 pl-9 pr-3 text-white outline-none focus:border-primary" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {list.map(({ n: [ar, tr, en], i }) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.015, 0.6) }}
            className="name-tile relative rounded-xl p-3 text-center">
            <span className="absolute top-1.5 left-2 text-[10px] text-primary/80 font-bold">{i + 1}</span>
            <p className="font-arabic text-2xl font-bold glow-gold leading-relaxed">{ar}</p>
            <p className="text-xs font-bold text-primary mt-1">{tr}</p>
            <p className="text-[10px] text-white/70">{en}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
