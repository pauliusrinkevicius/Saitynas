BEGIN;

INSERT INTO apklausa (pavadinimas, aprasymas, kurejas_id)
SELECT 'Programavimo kalbų apklausa',
       'Demonstracinė apklausa apie studentų naudojamas programavimo kalbas.',
       creator.id
FROM naudotojas AS creator
WHERE creator.email = 'creator1@example.com'
  AND NOT EXISTS (
      SELECT 1
      FROM apklausa
      WHERE pavadinimas = 'Programavimo kalbų apklausa'
  );

INSERT INTO klausimas
    (apklausa_id, klausimo_tekstas, a_variantas, b_variantas, c_variantas, d_variantas)
SELECT survey.id,
       question.klausimo_tekstas,
       question.a_variantas,
       question.b_variantas,
       question.c_variantas,
       question.d_variantas
FROM apklausa AS survey
CROSS JOIN (VALUES
    ('Kuri programavimo kalba jums labiausiai patinka?', 'Python', 'Java', 'C++', 'JavaScript'),
    ('Kurią programavimo kalbą naudojate dažniausiai?', 'Python', 'Java', 'C++', 'JavaScript'),
    ('Kokią kalbą norėtumėte išmokti geriau?', 'Python', 'Java', 'C++', 'JavaScript')
) AS question(klausimo_tekstas, a_variantas, b_variantas, c_variantas, d_variantas)
WHERE survey.pavadinimas = 'Programavimo kalbų apklausa'
  AND NOT EXISTS (SELECT 1 FROM klausimas);

INSERT INTO atsakymas (klausimas_id, pasirinktas_variantas, naudotojas_id)
SELECT question.id, ((question.id % 4) + 1), respondent.id
FROM klausimas AS question
CROSS JOIN naudotojas AS respondent
WHERE respondent.email = 'respondent1@example.com'
  AND NOT EXISTS (SELECT 1 FROM atsakymas)
ORDER BY question.id
LIMIT 3;

COMMIT;
