BEGIN;

WITH demo_apklausos(pavadinimas, aprasymas) AS (
    VALUES
        ('Programavimo kalbų apklausa', 'Apklausa apie studentų naudojamas, mėgstamas ir norimas išmokti programavimo kalbas.'),
        ('Studijų kokybės apklausa', 'Studentų nuomonė apie studijų turinį, dėstymą, vertinimą ir praktines veiklas.'),
        ('Nuotolinio mokymosi apklausa', 'Patirtys ir pasirinkimai mokantis nuotoliniu bei mišriu būdu.'),
        ('Dirbtinio intelekto naudojimas', 'Kaip studentai naudoja dirbtinio intelekto įrankius mokymuisi ir kūrybai.'),
        ('Studentų laisvalaikis', 'Studentų pomėgiai, poilsio įpročiai ir veiklos po paskaitų.'),
        ('Transportas į universitetą', 'Studentų kelionės į universitetą ir tvaraus judumo pasirinkimai.'),
        ('Darbas studijų metu', 'Darbo, studijų ir poilsio derinimo patirtys.'),
        ('Socialinių tinklų naudojimas', 'Socialinių tinklų platformos, jų paskirtis ir kasdienis naudojimas.'),
        ('Studentų mitybos įpročiai', 'Kasdieniai studentų valgymo, maisto ruošimo ir pasirinkimų įpročiai.'),
        ('Karjeros planai', 'Studentų profesiniai tikslai, norimos sritys ir darbo lūkesčiai.')
)
INSERT INTO apklausa (pavadinimas, aprasymas, kurejas_id)
SELECT demo.pavadinimas, demo.aprasymas, creator.id
FROM demo_apklausos AS demo
CROSS JOIN naudotojas AS creator
WHERE creator.email = 'creator1@example.com'
  AND NOT EXISTS (
      SELECT 1
      FROM apklausa AS existing
      WHERE existing.kurejas_id = creator.id
        AND existing.pavadinimas = demo.pavadinimas
  );

WITH demo_klausimai(apklausos_pavadinimas, klausimo_tekstas, a, b, c, d) AS (
    VALUES
        ('Programavimo kalbų apklausa', 'Kuri programavimo kalba jums labiausiai patinka?', 'Python', 'Java', 'C++', 'JavaScript'),
        ('Programavimo kalbų apklausa', 'Kurią programavimo kalbą naudojate dažniausiai?', 'Python', 'Java', 'C++', 'JavaScript'),
        ('Programavimo kalbų apklausa', 'Kokią kalbą norėtumėte išmokti geriau?', 'Python', 'Java', 'C++', 'JavaScript'),
        ('Programavimo kalbų apklausa', 'Kokio tipo projektus dažniausiai kuriate?', 'Internetines svetaines', 'Mobiliąsias programėles', 'Žaidimus', 'Duomenų analizės įrankius'),
        ('Programavimo kalbų apklausa', 'Kuri programavimo sritis jus domina labiausiai?', 'Dirbtinis intelektas', 'Kibernetinis saugumas', 'Žiniatinklio kūrimas', 'Duomenų mokslas'),

        ('Studijų kokybės apklausa', 'Kaip vertinate studijų programos turinio aktualumą?', 'Labai gerai', 'Gerai', 'Vidutiniškai', 'Prastai'),
        ('Studijų kokybės apklausa', 'Kaip dažnai paskaitose pateikiama praktinių pavyzdžių?', 'Beveik visada', 'Dažnai', 'Retai', 'Niekada'),
        ('Studijų kokybės apklausa', 'Kaip aiškiai dėstytojai pateikia atsiskaitymo reikalavimus?', 'Labai aiškiai', 'Pakankamai aiškiai', 'Ne visada aiškiai', 'Neaiškiai'),
        ('Studijų kokybės apklausa', 'Kuris mokymosi šaltinis jums naudingiausias?', 'Paskaitų medžiaga', 'Praktiniai darbai', 'Knygos ir straipsniai', 'Grupinės konsultacijos'),
        ('Studijų kokybės apklausa', 'Kaip vertinate savo studijų krūvį?', 'Tinkamas', 'Šiek tiek per didelis', 'Per didelis', 'Per mažas'),

        ('Nuotolinio mokymosi apklausa', 'Kaip dažnai dalyvaujate nuotolinėse paskaitose?', 'Kasdien', 'Kelis kartus per savaitę', 'Kartą per savaitę', 'Rečiau'),
        ('Nuotolinio mokymosi apklausa', 'Kur dažniausiai klausotės nuotolinių paskaitų?', 'Namuose', 'Universitete', 'Bibliotekoje', 'Kitoje vietoje'),
        ('Nuotolinio mokymosi apklausa', 'Kas labiausiai padeda susikaupti nuotolinių paskaitų metu?', 'Tyli aplinka', 'Aiški paskaitos struktūra', 'Trumpesnės pertraukos', 'Diskusijos su grupe'),
        ('Nuotolinio mokymosi apklausa', 'Koks mokymosi būdas jums priimtiniausias?', 'Kontaktinis', 'Nuotolinis', 'Mišrus', 'Neturiu pasirinkimo'),
        ('Nuotolinio mokymosi apklausa', 'Kokią nuotolinio mokymosi priemonę naudojate dažniausiai?', 'Vaizdo paskaitas', 'Įrašytas paskaitas', 'Virtualias užduotis', 'Diskusijų forumus'),

        ('Dirbtinio intelekto naudojimas', 'Kaip dažnai naudojate dirbtinio intelekto įrankius?', 'Kasdien', 'Kelis kartus per savaitę', 'Retai', 'Niekada'),
        ('Dirbtinio intelekto naudojimas', 'Kam dažniausiai pasitelkiate dirbtinį intelektą?', 'Idėjoms generuoti', 'Programuoti', 'Mokymosi medžiagai suprasti', 'Tekstams taisyti'),
        ('Dirbtinio intelekto naudojimas', 'Kaip dažnai patikrinate DI pateiktą informaciją?', 'Visada', 'Dažniausiai', 'Kartais', 'Niekada'),
        ('Dirbtinio intelekto naudojimas', 'Kaip DI įrankiai veikia jūsų mokymosi procesą?', 'Labai padeda', 'Šiek tiek padeda', 'Nedaro įtakos', 'Trukdo mokytis'),
        ('Dirbtinio intelekto naudojimas', 'Kuri DI naudojimo taisyklė jums svarbiausia?', 'Patikrinti šaltinius', 'Saugoti asmens duomenis', 'Nurodyti DI pagalbą', 'DI atsakymų nekopijuoti'),

        ('Studentų laisvalaikis', 'Kaip dažniausiai leidžiate laisvalaikį?', 'Sportuoju', 'Skaitau', 'Susitinku su draugais', 'Žiūriu filmus'),
        ('Studentų laisvalaikis', 'Kiek laiko per savaitę skiriate fiziniam aktyvumui?', 'Daugiau nei 5 val.', '3–5 val.', '1–2 val.', 'Neskiriu laiko'),
        ('Studentų laisvalaikis', 'Kokia veikla jums geriausiai padeda pailsėti?', 'Pasivaikščiojimas', 'Muzika', 'Laikas su artimaisiais', 'Rami veikla namuose'),
        ('Studentų laisvalaikis', 'Kaip dažnai savaitgaliais užsiimate savo pomėgiu?', 'Kiekvieną savaitgalį', 'Dažnai', 'Kartais', 'Retai'),
        ('Studentų laisvalaikis', 'Kur mieliausiai leidžiate laisvalaikį?', 'Gamtoje', 'Namuose', 'Miesto renginiuose', 'Sporto ar kultūros erdvėse'),

        ('Transportas į universitetą', 'Kaip dažniausiai vykstate į universitetą?', 'Pėsčiomis', 'Dviračiu ar paspirtuku', 'Viešuoju transportu', 'Automobiliu'),
        ('Transportas į universitetą', 'Kiek paprastai trunka kelionė į universitetą?', 'Iki 15 minučių', '16–30 minučių', '31–60 minučių', 'Daugiau nei valandą'),
        ('Transportas į universitetą', 'Kas svarbiausia renkantis kelionės būdą?', 'Kaina', 'Kelionės trukmė', 'Patogumas', 'Mažesnis poveikis aplinkai'),
        ('Transportas į universitetą', 'Kaip vertinate viešojo transporto pasiekiamumą?', 'Labai gerai', 'Gerai', 'Vidutiniškai', 'Prastai'),
        ('Transportas į universitetą', 'Kas paskatintų dažniau rinktis tvaresnį transportą?', 'Dažnesni maršrutai', 'Mažesnė kaina', 'Daugiau dviračių takų', 'Patogesnės stotelės'),

        ('Darbas studijų metu', 'Ar šiuo metu dirbate studijų metu?', 'Taip, visu etatu', 'Taip, ne visu etatu', 'Kartais dirbu', 'Šiuo metu nedirbu'),
        ('Darbas studijų metu', 'Kiek valandų per savaitę paprastai dirbate?', 'Iki 10 valandų', '11–20 valandų', '21–30 valandų', 'Daugiau nei 30 valandų'),
        ('Darbas studijų metu', 'Kas svarbiausia derinant darbą ir studijas?', 'Lankstus grafikas', 'Darbdavio supratingumas', 'Laiko planavimas', 'Mažesnis studijų krūvis'),
        ('Darbas studijų metu', 'Kokią naudą labiausiai suteikia darbas studijų laikotarpiu?', 'Pajamas', 'Profesinę patirtį', 'Naujus ryšius', 'Aiškesnę karjeros kryptį'),
        ('Darbas studijų metu', 'Kaip šiuo metu vertinate darbo ir studijų pusiausvyrą?', 'Labai gerai', 'Pakankamai gerai', 'Sudėtinga', 'Labai sudėtinga'),

        ('Socialinių tinklų naudojimas', 'Kurią platformą naudojate dažniausiai?', 'Instagram', 'TikTok', 'Facebook', 'YouTube'),
        ('Socialinių tinklų naudojimas', 'Kiek laiko per dieną praleidžiate socialiniuose tinkluose?', 'Iki 1 valandos', '1–2 valandas', '2–4 valandas', 'Daugiau nei 4 valandas'),
        ('Socialinių tinklų naudojimas', 'Kam dažniausiai naudojate socialinius tinklus?', 'Bendrauti', 'Naujienoms sekti', 'Mokytis', 'Pramogauti'),
        ('Socialinių tinklų naudojimas', 'Kaip dažnai tikrinate informaciją prieš ja dalindamiesi?', 'Visada', 'Dažniausiai', 'Kartais', 'Niekada'),
        ('Socialinių tinklų naudojimas', 'Ar socialinių tinklų naudojimas trukdo susikaupti studijoms?', 'Dažnai trukdo', 'Kartais trukdo', 'Retai trukdo', 'Netrukdo'),

        ('Studentų mitybos įpročiai', 'Kaip dažnai valgote pusryčius?', 'Kasdien', 'Dažnai', 'Retai', 'Niekada'),
        ('Studentų mitybos įpročiai', 'Kur dažniausiai pietaujate studijų dienomis?', 'Atsinešu maisto iš namų', 'Valgykloje', 'Kavinėje', 'Pietų nevalgau'),
        ('Studentų mitybos įpročiai', 'Kaip dažnai gaminate maistą namuose?', 'Kasdien', 'Kelis kartus per savaitę', 'Kartą per savaitę', 'Retai arba niekada'),
        ('Studentų mitybos įpročiai', 'Kas labiausiai lemia jūsų maisto pasirinkimą?', 'Kaina', 'Skonis', 'Maistinė vertė', 'Paruošimo greitis'),
        ('Studentų mitybos įpročiai', 'Kiek vandens paprastai išgeriate per dieną?', 'Mažiau nei 1 litrą', '1–1,5 litro', '1,5–2 litrus', 'Daugiau nei 2 litrus'),

        ('Karjeros planai', 'Ką planuojate veikti baigę studijas?', 'Dirbti Lietuvoje', 'Dirbti užsienyje', 'Tęsti studijas', 'Dar nenusprendžiau'),
        ('Karjeros planai', 'Kuri profesinė sritis jus domina labiausiai?', 'Programavimas', 'Duomenų analizė', 'Dizainas ir kūryba', 'Projektų valdymas'),
        ('Karjeros planai', 'Koks darbo modelis jums patraukliausias?', 'Darbas biure', 'Nuotolinis darbas', 'Mišrus darbas', 'Lankstus, pagal užduotis'),
        ('Karjeros planai', 'Kas svarbiausia renkantis pirmąjį darbą?', 'Atlyginimas', 'Mokymosi galimybės', 'Gera komanda', 'Prasmingos užduotys'),
        ('Karjeros planai', 'Kokių įgūdžių norėtumėte įgyti artimiausiu metu?', 'Techninių įgūdžių', 'Užsienio kalbų', 'Komandinio darbo', 'Viešojo kalbėjimo')
)
INSERT INTO klausimas
    (apklausa_id, klausimo_tekstas, a_variantas, b_variantas, c_variantas, d_variantas)
SELECT survey.id,
       question.klausimo_tekstas,
       question.a,
       question.b,
       question.c,
       question.d
FROM demo_klausimai AS question
JOIN naudotojas AS creator ON creator.email = 'creator1@example.com'
JOIN apklausa AS survey
  ON survey.kurejas_id = creator.id
 AND survey.pavadinimas = question.apklausos_pavadinimas
WHERE NOT EXISTS (
    SELECT 1
    FROM klausimas AS existing
    WHERE existing.apklausa_id = survey.id
      AND existing.klausimo_tekstas = question.klausimo_tekstas
);

INSERT INTO atsakymas (klausimas_id, pasirinktas_variantas, naudotojas_id)
SELECT question.id,
       ((question.id + demo_respondents.variant_offset) % 4) + 1,
       respondent.id
FROM klausimas AS question
JOIN apklausa AS survey ON survey.id = question.apklausa_id
JOIN naudotojas AS creator
  ON creator.id = survey.kurejas_id
 AND creator.email = 'creator1@example.com'
CROSS JOIN (VALUES
    ('respondent1@example.com', 0),
    ('respondent2@example.com', 1),
    ('respondent3@example.com', 2)
) AS demo_respondents(email, variant_offset)
JOIN naudotojas AS respondent ON respondent.email = demo_respondents.email
WHERE survey.pavadinimas IN (
    'Programavimo kalbų apklausa',
    'Studijų kokybės apklausa',
    'Nuotolinio mokymosi apklausa',
    'Dirbtinio intelekto naudojimas',
    'Studentų laisvalaikis',
    'Transportas į universitetą',
    'Darbas studijų metu',
    'Socialinių tinklų naudojimas',
    'Studentų mitybos įpročiai',
    'Karjeros planai'
)
  AND NOT EXISTS (
      SELECT 1
      FROM atsakymas AS existing
      WHERE existing.klausimas_id = question.id
        AND existing.naudotojas_id = respondent.id
  );

DO $$
DECLARE
    survey_count INTEGER;
    undersized_surveys INTEGER;
    demo_answer_count INTEGER;
BEGIN
    SELECT COUNT(*)
    INTO survey_count
    FROM apklausa AS survey
    JOIN naudotojas AS creator ON creator.id = survey.kurejas_id
    WHERE creator.email = 'creator1@example.com'
      AND survey.pavadinimas IN (
          'Programavimo kalbų apklausa',
          'Studijų kokybės apklausa',
          'Nuotolinio mokymosi apklausa',
          'Dirbtinio intelekto naudojimas',
          'Studentų laisvalaikis',
          'Transportas į universitetą',
          'Darbas studijų metu',
          'Socialinių tinklų naudojimas',
          'Studentų mitybos įpročiai',
          'Karjeros planai'
      );

    SELECT COUNT(*)
    INTO undersized_surveys
    FROM apklausa AS survey
    JOIN naudotojas AS creator ON creator.id = survey.kurejas_id
    WHERE creator.email = 'creator1@example.com'
      AND survey.pavadinimas IN (
          'Programavimo kalbų apklausa',
          'Studijų kokybės apklausa',
          'Nuotolinio mokymosi apklausa',
          'Dirbtinio intelekto naudojimas',
          'Studentų laisvalaikis',
          'Transportas į universitetą',
          'Darbas studijų metu',
          'Socialinių tinklų naudojimas',
          'Studentų mitybos įpročiai',
          'Karjeros planai'
      )
      AND (
          SELECT COUNT(*)
          FROM klausimas
          WHERE klausimas.apklausa_id = survey.id
      ) < 5;

    SELECT COUNT(*)
    INTO demo_answer_count
    FROM atsakymas AS answer
    JOIN klausimas AS question ON question.id = answer.klausimas_id
    JOIN apklausa AS survey ON survey.id = question.apklausa_id
    JOIN naudotojas AS creator ON creator.id = survey.kurejas_id
    JOIN naudotojas AS respondent ON respondent.id = answer.naudotojas_id
    WHERE creator.email = 'creator1@example.com'
      AND respondent.email IN (
          'respondent1@example.com',
          'respondent2@example.com',
          'respondent3@example.com'
      )
      AND survey.pavadinimas IN (
          'Programavimo kalbų apklausa',
          'Studijų kokybės apklausa',
          'Nuotolinio mokymosi apklausa',
          'Dirbtinio intelekto naudojimas',
          'Studentų laisvalaikis',
          'Transportas į universitetą',
          'Darbas studijų metu',
          'Socialinių tinklų naudojimas',
          'Studentų mitybos įpročiai',
          'Karjeros planai'
      );

    IF survey_count < 10 OR undersized_surveys > 0 OR demo_answer_count < 100 THEN
        RAISE EXCEPTION
            'Demo seed verification failed: % surveys, % surveys with fewer than 5 questions, % demo answers',
            survey_count, undersized_surveys, demo_answer_count;
    END IF;
END $$;

COMMIT;
