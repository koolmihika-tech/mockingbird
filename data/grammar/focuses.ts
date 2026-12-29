// The conjugations lessons practice. `label` shows at the top of the lesson,
// `hint` introduces the pattern question, `rule` is in every explanation.

interface Focus {
  label: string;
  hint: string;
  rule: string;
}

const f = (label: string, hint: string, rule: string): Focus => ({ label, hint: `These all use ${hint}.`, rule });

export const FOCUSES = {
  // Present
  "pres-ar-yo": f("Present tense · -ar verbs · yo", "the yo form of an -ar verb", "Regular -ar verbs in the present: drop -ar and add -o for yo."),
  "pres-ar-tu": f("Present tense · -ar verbs · tú", "the tú form of an -ar verb", "Regular -ar verbs in the present: drop -ar and add -as for tú."),
  "pres-ar-el": f("Present tense · -ar verbs · él / ella / usted", "the él / ella form of an -ar verb", "Regular -ar verbs in the present: drop -ar and add -a for él, ella and usted."),
  "pres-ar-nos": f("Present tense · -ar verbs · nosotros", "the nosotros form of an -ar verb", "Regular -ar verbs in the present: drop -ar and add -amos for nosotros."),
  "pres-ar-ellos": f("Present tense · -ar verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -ar verb", "Regular -ar verbs in the present: drop -ar and add -an for ellos, ellas and ustedes."),
  "pres-er-tu": f("Present tense · -er verbs · tú", "the tú form of an -er verb", "Regular -er verbs in the present: drop -er and add -es for tú."),
  "pres-er-ellos": f("Present tense · -er verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -er verb", "Regular -er verbs in the present: drop -er and add -en for ellos, ellas and ustedes."),
  "pres-ir-el": f("Present tense · -ir verbs · él / ella / usted", "the él / ella form of an -ir verb", "Regular -ir verbs in the present: drop -ir and add -e for él, ella and usted."),
  "pres-erir-yo": f("Present tense · -er / -ir verbs · yo", "the yo form of an -er or -ir verb", "Regular -er and -ir verbs in the present: drop the ending and add -o for yo."),
  "pres-go": f("Present tense · irregular yo forms (-go verbs)", "a yo form that ends in -go", "Some verbs have an irregular yo form in the present that ends in -go."),
  "pres-ie": f("Present tense · stem-changing verbs (e → ie)", "a verb whose stem changes from e to ie", "In these verbs the stressed e of the stem becomes ie, except with nosotros and vosotros."),
  "pres-ue": f("Present tense · stem-changing verbs (o → ue)", "a verb whose stem changes from o to ue", "In these verbs the stressed o of the stem becomes ue, except with nosotros and vosotros."),
  "refl-yo": f("Present tense · reflexive verbs · yo", "the yo form of a reflexive verb", "Reflexive verbs with yo take me before the verb, and the verb is conjugated as usual."),
  "refl-el": f("Present tense · reflexive verbs · él / ella / usted", "the él / ella form of a reflexive verb", "Reflexive verbs with él, ella and usted take se before the verb, and the verb is conjugated as usual."),
  "refl-ellos": f("Present tense · reflexive verbs · ellos / ellas / ustedes", "the ellos / ellas form of a reflexive verb", "Reflexive verbs with ellos, ellas and ustedes take se before the verb, and the verb is conjugated as usual."),
  "prog-yo": f("Present progressive · yo", "estoy + -ando / -iendo", "For something happening right now, use estoy + the gerund: -ar → -ando, -er / -ir → -iendo (-yendo after a vowel)."),
  "prog-el": f("Present progressive · él / ella / usted", "está + -ando / -iendo", "For something happening right now, use está + the gerund: -ar → -ando, -er / -ir → -iendo (-yendo after a vowel)."),
  "seguir": f("Seguir and ir + gerund", "seguir or ir with a gerund", "Seguir + gerund means to keep doing something; ir + gerund means to do it little by little."),
  "ira-tu": f("Near future · ir a + infinitive · tú", "vas a + infinitive", "To say what you are going to do, use vas a + the infinitive."),
  "ira-nos": f("Near future · ir a + infinitive · nosotros", "vamos a + infinitive", "To say what we are going to do, use vamos a + the infinitive."),
  "ira-ellos": f("Near future · ir a + infinitive · ellos / ellas / ustedes", "van a + infinitive", "To say what they are going to do, use van a + the infinitive."),
  // Preterite
  "pret-ar-yo": f("Past tense (preterite) · -ar verbs · yo", "the yo form of an -ar verb in the past", "Regular -ar verbs in the preterite: drop -ar and add -é for yo."),
  "pret-ar-tu": f("Past tense (preterite) · -ar verbs · tú", "the tú form of an -ar verb in the past", "Regular -ar verbs in the preterite: drop -ar and add -aste for tú."),
  "pret-ar-el": f("Past tense (preterite) · -ar verbs · él / ella / usted", "the él / ella form of an -ar verb in the past", "Regular -ar verbs in the preterite: drop -ar and add -ó for él, ella and usted."),
  "pret-ar-nos": f("Past tense (preterite) · -ar verbs · nosotros", "the nosotros form of an -ar verb in the past", "Regular -ar verbs in the preterite: drop -ar and add -amos for nosotros, the same as in the present."),
  "pret-ar-ellos": f("Past tense (preterite) · -ar verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -ar verb in the past", "Regular -ar verbs in the preterite: drop -ar and add -aron for ellos, ellas and ustedes."),
  "pret-er-yo": f("Past tense (preterite) · -er / -ir verbs · yo", "the yo form of an -er or -ir verb in the past", "Regular -er and -ir verbs in the preterite: drop the ending and add -í for yo."),
  "pret-er-el": f("Past tense (preterite) · -er / -ir verbs · él / ella / usted", "the él / ella form of an -er or -ir verb in the past", "Regular -er and -ir verbs in the preterite: drop the ending and add -ió for él, ella and usted."),
  "pret-er-ellos": f("Past tense (preterite) · -er / -ir verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -er or -ir verb in the past", "Regular -er and -ir verbs in the preterite: drop the ending and add -ieron for ellos, ellas and ustedes."),
  "pret-u": f("Past tense (preterite) · u-stem irregulars · yo", "the yo form of a verb with a u stem in the past", "These verbs switch to a u stem in the preterite, and yo ends in -e with no accent."),
  "pret-j": f("Past tense (preterite) · j-stem irregulars · yo", "the yo form of a verb with a j stem in the past", "These verbs switch to a j stem in the preterite, and yo ends in -e with no accent."),
  "pret-j-ellos": f("Past tense (preterite) · j-stem irregulars · ellos / ellas / ustedes", "the ellos / ellas form of a verb with a j stem in the past", "These verbs switch to a j stem in the preterite, and ellos ends in -eron (not -ieron)."),
  "pret-i": f("Past tense (preterite) · stem-changing -ir verbs · él / ella / usted", "an -ir verb whose stem changes from e to i in the past", "In these -ir verbs the e of the stem becomes i in the preterite for él, ella and usted."),
  "pret-spell": f("Past tense (preterite) · -car, -gar, -zar verbs · yo", "a yo form with a spelling change in the past", "To keep the sound before -é, c becomes qu, g becomes gu and z becomes c."),
  // Imperfect
  "imp-ar-yo": f("Imperfect · -ar verbs · yo", "the yo form of an -ar verb in the imperfect", "For what used to happen: drop -ar and add -aba for yo."),
  "imp-ar-el": f("Imperfect · -ar verbs · él / ella / usted", "the él / ella form of an -ar verb in the imperfect", "For what used to happen or how things were: drop -ar and add -aba for él, ella and usted."),
  "imp-ar-ellos": f("Imperfect · -ar verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -ar verb in the imperfect", "For what used to happen: drop -ar and add -aban for ellos, ellas and ustedes."),
  "imp-er-yo": f("Imperfect · -er / -ir verbs · yo", "the yo form of an -er or -ir verb in the imperfect", "For what used to happen or how you felt: drop -er / -ir and add -ía for yo."),
  "imp-er-el": f("Imperfect · -er / -ir verbs · él / ella / usted", "the él / ella form of an -er or -ir verb in the imperfect", "For what used to happen or how things were: drop -er / -ir and add -ía for él, ella and usted."),
  "imp-er-ellos": f("Imperfect · -er / -ir verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -er or -ir verb in the imperfect", "For what used to happen: drop -er / -ir and add -ían for ellos, ellas and ustedes."),
  "imp-irr": f("Imperfect · ser, ir and ver", "ser, ir or ver in the imperfect", "Only three verbs are irregular in the imperfect: ser (era), ir (iba) and ver (veía)."),
  // Present perfect
  "perf-yo": f("Present perfect · yo", "he + a past participle", "For what you have done: he + the participle. -ar → -ado, -er / -ir → -ido."),
  "perf-el": f("Present perfect · él / ella / usted", "ha + a past participle", "For what someone has done: ha + the participle. -ar → -ado, -er / -ir → -ido."),
  "perf-nos": f("Present perfect · nosotros", "hemos + a past participle", "For what we have done: hemos + the participle. -ar → -ado, -er / -ir → -ido."),
  "perf-irr": f("Present perfect · irregular participles · yo", "he + an irregular participle", "Some participles are irregular, such as hecho, visto, dicho, puesto, escrito, abierto, roto and vuelto."),
  // Commands
  "cmd-tu": f("Commands · tú", "a tú command", "The regular tú command looks like the él / ella form of the present."),
  "cmd-tu-irr": f("Commands · irregular tú forms", "a short, irregular tú command", "Eight verbs have a short tú command: di, haz, pon, ten, ven, sal, sé and ve."),
  "cmd-tu-neg": f("Negative commands · tú", "a negative tú command", "To tell a friend not to do something, swap the vowel: -ar → -es, -er / -ir → -as."),
  "cmd-ud": f("Commands · usted", "an usted command", "For usted commands, swap the vowel: -ar → -e, -er / -ir → -a."),
  "cmd-uds": f("Commands · ustedes", "an ustedes command", "For ustedes commands, swap the vowel and add -n: -ar → -en, -er / -ir → -an."),
  // Future and conditional
  "fut-yo": f("Future · yo", "the yo form of the future", "In the future, add -é to the whole infinitive for yo."),
  "fut-tu": f("Future · tú", "the tú form of the future", "In the future, add -ás to the whole infinitive for tú."),
  "fut-el": f("Future · él / ella / usted", "the él / ella form of the future", "In the future, add -á to the whole infinitive for él, ella and usted."),
  "fut-nos": f("Future · nosotros", "the nosotros form of the future", "In the future, add -emos to the whole infinitive for nosotros."),
  "fut-ellos": f("Future · ellos / ellas / ustedes", "the ellos / ellas form of the future", "In the future, add -án to the whole infinitive for ellos, ellas and ustedes."),
  "fut-irr": f("Future · irregular stems · nosotros", "the nosotros form of a future with an irregular stem", "Some verbs shorten or change their stem in the future (tendr-, podr-, har-…), then take the usual -emos."),
  "fut-prob": f("Future of probability · él / ella / usted", "the future to guess about the present", "Spanish uses the future to guess about the present: ¿Cuánto costará? = I wonder how much it costs."),
  "cond-yo": f("Conditional · yo", "the yo form of the conditional", "For what you would do, add -ía to the whole infinitive for yo."),
  "cond-el": f("Conditional · él / ella / usted", "the él / ella form of the conditional", "For what someone would do, add -ía to the whole infinitive for él, ella and usted."),
  "cond-nos": f("Conditional · nosotros", "the nosotros form of the conditional", "For what we would do, add -íamos to the whole infinitive for nosotros."),
  "cond-ellos": f("Conditional · ellos / ellas / ustedes", "the ellos / ellas form of the conditional", "For what they would do, add -ían to the whole infinitive for ellos, ellas and ustedes."),
  "cond-irr": f("Conditional · irregular stems · yo", "the yo form of a conditional with an irregular stem", "The conditional uses the same irregular stems as the future (tendr-, podr-, har-…), then -ía for yo."),
  "cond-prob": f("Conditional of probability · él / ella / usted", "the conditional to guess about the past", "Spanish uses the conditional to guess about the past: Tendría veinte años = He was probably twenty."),
  // Present subjunctive
  "subj-ar-tu": f("Present subjunctive · -ar verbs · tú", "the tú form of an -ar verb in the subjunctive", "After wishes, requests and advice with que, -ar verbs take -es for tú."),
  "subj-ar-nos": f("Present subjunctive · -ar verbs · nosotros", "the nosotros form of an -ar verb in the subjunctive", "After wishes, requests and advice with que, -ar verbs take -emos for nosotros."),
  "subj-ar-ellos": f("Present subjunctive · -ar verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -ar verb in the subjunctive", "After doubts, opinions and wishes with que, -ar verbs take -en for ellos, ellas and ustedes."),
  "subj-er-el": f("Present subjunctive · -er / -ir verbs · él / ella / usted", "the él / ella form of an -er or -ir verb in the subjunctive", "After wishes, requests and advice with que, -er and -ir verbs take -a for él, ella and usted."),
  "subj-er-ellos": f("Present subjunctive · -er / -ir verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -er or -ir verb in the subjunctive", "After wishes, doubts and advice with que, -er and -ir verbs take -an for ellos, ellas and ustedes."),
  "subj-go": f("Present subjunctive · -go verbs · él / ella / usted", "the subjunctive of a verb whose yo form ends in -go", "The subjunctive builds on the yo form, so hago gives haga and tengo gives tenga."),
  "subj-irr": f("Present subjunctive · irregular verbs · él / ella / usted", "an irregular verb in the subjunctive", "Six verbs are irregular in the subjunctive: sea, vaya, esté, sepa, haya and dé."),
  "subj-stem": f("Present subjunctive · stem-changing verbs · tú", "a stem-changing verb in the subjunctive", "Stem changes carry over to the subjunctive: e → ie (or i) and o → ue."),
  "subj-cuando": f("Present subjunctive after cuando · yo", "the subjunctive after a time word like cuando, for the future", "After cuando, en cuanto or hasta que, use the subjunctive for something that hasn't happened yet."),
  "subj-perf": f("Present perfect subjunctive · haya + participle", "haya(s/n) + a past participle", "To react to or doubt something that has already happened, use haya, hayas or hayan + the participle."),
  // Imperfect subjunctive
  "isubj-ar": f("Imperfect subjunctive · -ar verbs · él / ella / usted", "an -ar verb in the imperfect subjunctive", "After a wish or request in the past, take the ellos preterite, drop -ron and add -ra: hablaron → hablara."),
  "isubj-ar-tu": f("Imperfect subjunctive · -ar verbs · tú", "the tú form of an -ar verb in the imperfect subjunctive", "Take the ellos preterite, drop -ron and add -ras for tú: hablaron → hablaras."),
  "isubj-ar-ellos": f("Imperfect subjunctive · -ar verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -ar verb in the imperfect subjunctive", "Take the ellos preterite, drop -ron and add -ran for ellos: hablaron → hablaran."),
  "isubj-er": f("Imperfect subjunctive · -er / -ir verbs · él / ella / usted", "an -er or -ir verb in the imperfect subjunctive", "Take the ellos preterite, drop -ron and add -ra: comieron → comiera."),
  "isubj-er-ellos": f("Imperfect subjunctive · -er / -ir verbs · ellos / ellas / ustedes", "the ellos / ellas form of an -er or -ir verb in the imperfect subjunctive", "Take the ellos preterite, drop -ron and add -ran for ellos: comieron → comieran."),
  "isubj-irr": f("Imperfect subjunctive · irregular verbs · yo", "an irregular verb in the imperfect subjunctive, after si", "For unreal situations with si, use the irregular preterite stem: tuvieron → tuviera, fueron → fuera."),
  "isubj-irr-el": f("Imperfect subjunctive · irregular verbs · él / ella / usted", "an irregular verb in the imperfect subjunctive", "Use the irregular preterite stem: hicieron → hiciera, dijeron → dijera, fueron → fuera."),
  "isubj-polite": f("Imperfect subjunctive · polite wishes and ojalá · tú", "the tú form of the imperfect subjunctive, for polite or unlikely wishes", "Me gustaría que and ojalá take the imperfect subjunctive: drop -ron from the ellos preterite and add -ras."),
  "isubj-se": f("Imperfect subjunctive · -se forms · él / ella / usted", "the -se form of the imperfect subjunctive", "The formal alternative to -ra is -se: drop -ron from the ellos preterite and add -se (hablaron → hablase)."),
  // Compound tenses
  "plup-yo": f("Past perfect · yo", "había + a past participle", "For what had already happened, use había + the participle for yo."),
  "plup-el": f("Past perfect · él / ella / usted", "había + a past participle", "For what had already happened, use había + the participle for él, ella and usted."),
  "plup-ellos": f("Past perfect · ellos / ellas / ustedes", "habían + a past participle", "For what had already happened, use habían + the participle for ellos, ellas and ustedes."),
  "plup-irr": f("Past perfect · irregular participles · él / ella / usted", "había + an irregular participle", "Use había + the participle. Several common ones are irregular, such as hecho, dicho, escrito, visto and puesto."),
  "futp-yo": f("Future perfect · yo", "habré + a past participle", "For what will be finished by a certain time, use habré + the participle for yo."),
  "futp-ellos": f("Future perfect · ellos / ellas / ustedes", "habrán + a past participle", "For what will be finished by a certain time, use habrán + the participle for ellos, ellas and ustedes."),
  "condp-yo": f("Conditional perfect · yo", "habría + a past participle", "For what you would have done, use habría + the participle for yo."),
  "condp-el": f("Conditional perfect · él / ella / usted", "habría + a past participle", "For what would have happened, use habría + the participle for él, ella and usted."),
  "condp-nos": f("Conditional perfect · nosotros", "habríamos + a past participle", "For what we would have done, use habríamos + the participle for nosotros."),
  "psubj-yo": f("Past perfect subjunctive · yo", "hubiera + a past participle, after si", "For a past that didn't happen, use si + hubiera + the participle for yo."),
  "psubj-tu": f("Past perfect subjunctive · tú", "hubieras + a past participle", "For a past that didn't happen, use hubieras + the participle for tú."),
  "psubj-el": f("Past perfect subjunctive · él / ella / usted", "hubiera + a past participle", "For a past that didn't happen, use hubiera + the participle for él, ella and usted."),
  "psubj-nos": f("Past perfect subjunctive · nosotros", "hubiéramos + a past participle", "For a past that didn't happen, use hubiéramos + the participle for nosotros."),
  "psubj-ellos": f("Past perfect subjunctive · ellos / ellas / ustedes", "hubieran + a past participle", "For a past that didn't happen, use hubieran + the participle for ellos, ellas and ustedes."),
  "inf-perf": f("Perfect infinitive · haber + participle", "haber + a past participle after a preposition or verb", "After words like después de, por and sin, use haber + the participle for something done earlier."),
  // Passive
  "se-pasiva": f("Passive with se", "se + a verb that agrees with the thing", "When it doesn't matter who does it, use se + the verb: singular for one thing, plural for several."),
  "ser-pasiva": f("Passive with ser · fue / fueron + participle", "fue or fueron + a participle that agrees with the subject", "In the ser passive the participle agrees with the subject: -o, -a, -os or -as."),
} satisfies Record<string, Focus>;

export type FocusKey = keyof typeof FOCUSES;
