// Original texts and comprehension questions for the 24-module preview.
const readings = [
  ['Op het naamkaartje staat Noor. “Hallo, ik heet Noor,” zegt ze tegen Sam.', 'What is the name on the badge?', 'noor'],
  ['Mijn zus woont in Utrecht. Haar twee kinderen gaan daar naar school.', 'How many children does the speaker’s sister have? Use a number or Dutch word.', '2|twee'],
  ['De bakker opent maandag om acht uur. Op zondag is de winkel gesloten.', 'What time does the bakery open on Monday?', '8|8:00|08:00|acht|acht uur'],
  ['Om zeven uur ontbijt ik thuis. Daarna fiets ik naar mijn werk.', 'What does the speaker do at seven? Give the Dutch verb.', 'ontbijt|ontbijten'],
  ['Ik wil graag brood en water. De vis koop ik morgen.', 'Which item will the shopper buy tomorrow? Give the Dutch word.', 'vis|de vis'],
  ['Er zijn twee slaapkamers boven. Beneden is er een kleine keuken.', 'Which room is downstairs? Give the Dutch word.', 'keuken|de keuken|een kleine keuken'],
  ['Loop bij de brug linksaf. Het station ligt naast de bibliotheek.', 'Which building is beside the station? Give the Dutch word.', 'bibliotheek|de bibliotheek'],
  ['“Goedemiddag, ik heet Isa. Mag ik een glas water?” De medewerker geeft Isa een glas.', 'What did Isa ask to drink? Give the Dutch word.', 'water|het water'],
  ['Uw afspraak op woensdag vervalt. U kunt donderdag om elf uur komen.', 'Which day is the new appointment? Answer in Dutch.', 'donderdag'],
  ['Sinds maandag heb ik buikpijn. De dokter kan mij vrijdag onderzoeken.', 'When did the pain start? Answer in Dutch.', 'maandag|sinds maandag'],
  ['Gisteren heb ik mijn oma bezocht. Daarna heb ik voor haar gekookt.', 'Whom did the speaker visit? Answer in Dutch.', 'oma|mijn oma|zijn oma|haar oma'],
  ['Ik ga vrijdag niet mee naar de film. Zaterdag heb ik wel tijd.', 'Which day is the speaker free? Answer in Dutch.', 'zaterdag'],
  ['Ik kan mijn ochtenddienst niet werken. Mijn collega neemt die dienst over.', 'Which shift is affected? Give the Dutch word.', 'ochtenddienst|de ochtenddienst'],
  ['De leerkracht vraagt of u dinsdag na school kunt komen. Uw zoon hoeft niet mee.', 'Who can stay home? Answer in Dutch.', 'uw zoon|zoon|de zoon'],
  ['Het lekt onder de gootsteen. De monteur komt morgen tussen negen en tien.', 'Where is the leak? Give the Dutch location.', 'onder de gootsteen'],
  ['Voor het gesprek neemt u uw identiteitsbewijs mee. Een kopie is voldoende.', 'What document do you need to bring? Answer in Dutch.', 'identiteitsbewijs|een identiteitsbewijs|uw identiteitsbewijs'],
  ['Toen ik bij het station aankwam, was de trein al weg. Ik nam daarom de bus.', 'Which transport did the narrator take? Answer in Dutch.', 'bus|de bus'],
  ['Ik steun het plan als de bibliotheek ook op zaterdag openblijft. Anders stem ik tegen.', 'Which day must the library remain open? Answer in Dutch.', 'zaterdag|op zaterdag'],
  ['Wij zoeken iemand die twee avonden per week kan werken. Ervaring is welkom, maar niet verplicht.', 'How many evenings per week are required?', '2|twee|twee avonden'],
  ['Uw aanvraag is ontvangen. Het besluit wordt binnen vier weken per brief verstuurd.', 'How will the decision be sent? Answer in Dutch.', 'per brief|met een brief|via een brief'],
  ['De gemeente test volgende maand een autovrije straat. Bewoners mogen vóór de proef reageren.', 'Who can respond before the trial? Answer in Dutch.', 'bewoners|de bewoners'],
  ['Hoewel de meeste winkels op maandag open zijn, sluit deze bakker elke maandag.', 'Which shop is closed on Monday? Answer in Dutch.', 'bakker|de bakker|deze bakker'],
  ['De bezorgdienst biedt een vervangend pakket aan. De klant vraagt liever om geld terug.', 'What does the customer prefer? Answer in Dutch.', 'geld terug|het geld terug|een terugbetaling|terugbetaling'],
  ['De balie behandelt alleen aanvragen met een volledig formulier. Bij uw aanvraag ontbreekt de handtekening.', 'What is missing? Answer in Dutch.', 'handtekening|de handtekening|een handtekening'],
] as const;

export const COURSE_READING = readings.map(([text, prompt, accepted]) => ({
  text, prompt, accepted: accepted.split('|'),
}));
