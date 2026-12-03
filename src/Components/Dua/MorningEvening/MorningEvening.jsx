import DuaCategoryPage from "../DuaCategoryPage";

const MorningEvening = () => (
  <DuaCategoryPage
    endpoint="morning-evening"
    pageTitle="Morning And Evening | Dua"
    fallbackTitleEn="Morning And Evening Dua"
    fallbackTitleBn="সকাল ও সন্ধ্যার দু'আ"
    bismillahIds={[2, 3, 4]}
    showInlineTimes
  />
);

export default MorningEvening;
