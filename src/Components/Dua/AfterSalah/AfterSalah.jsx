import DuaCategoryPage from "../DuaCategoryPage";

const AfterSalah = () => (
  <DuaCategoryPage
    endpoint="after-salah"
    pageTitle="Dhikr After Salah | Dua"
    fallbackTitleEn="Dhikr After Salah"
    fallbackTitleBn="সালাতের পরের জিকির"
    bismillahIds={[11, 12, 13]}
  />
);

export default AfterSalah;
