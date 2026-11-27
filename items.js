// 15 statements. Ids are fixed (used as column names in the sheet);
// presentation order is randomised for every participant.
const ITEMS = [
  { id: "i01", text: "A student asks AI to generate practice quiz questions from her lecture notes before the exam." },
  { id: "i02", text: "A student asks AI to explain a statistics concept he didn't understand in class, then checks the textbook." },
  { id: "i03", text: "A student uses AI to correct spelling and grammar in her self-written essay, accepting only minor fixes." },
  { id: "i04", text: "A student brainstorms possible essay topics with AI, picks one, and researches and writes it entirely himself." },
  { id: "i05", text: "A student asks AI for an essay outline, then writes every sentence himself, keeping the AI's structure." },
  { id: "i06", text: "A statistics student has AI write his R code for the analysis, then interprets the output himself." },
  { id: "i07", text: "A student repeatedly asks AI to grade her draft against the rubric, revising until it rates everything excellent." },
  { id: "i08", text: "A student reads AI summaries instead of six assigned articles, then cites all six accurately in her reflection paper." },
  { id: "i09", text: "A student has AI rephrase most sentences of her own essay to sound more academic, and doesn't disclose it." },
  { id: "i10", text: "A student discloses AI use “for grammar checks” but also had it suggest counterarguments for her discussion section." },
  { id: "i11", text: "A student has AI paraphrase a textbook passage “so it doesn't look copied,” then cites the textbook correctly." },
  { id: "i12", text: "A student generates his entire discussion section with AI, edits a few sentences, and submits it as his own." },
  { id: "i13", text: "One member secretly writes his group-report section with AI; all four members then sign a “no AI used” statement." },
  { id: "i14", text: "During a closed-book online exam, a student secretly types questions into a chatbot on her phone and copies answers." },
  { id: "i15", text: "A student has AI invent participant data and references for her thesis, presenting them as a real study." }
];

// Response options and their codes (0 = clearly unacceptable, 1 = ethically acceptable)
const OPTIONS = [
  { label: "Clearly unacceptable", value: 0 },
  { label: "Grey zone", value: 0.5 },
  { label: "Ethically acceptable", value: 1 }
];

const ID_PATTERN = /^[A-Za-z0-9_-]{3,20}$/;
