// 15 statements. Ids are fixed (used as column names in the sheet);
// presentation order is randomised for every participant.
const ITEMS = [
  { id: "i01", text: "Before an exam, a student uses AI to create practice quiz questions from her lecture notes." },
  { id: "i02", text: "A student asks AI to explain a statistics concept he didn't understand in class, then checks it in the textbook." },
  { id: "i03", text: "A student writes an essay herself and uses AI only to correct spelling and small grammar mistakes." },
  { id: "i04", text: "A student uses AI to come up with essay topics, chooses one, then researches and writes the essay himself." },
  { id: "i05", text: "A student asks AI for an essay outline, follows its structure, but writes every sentence himself." },
  { id: "i06", text: "A statistics student uses AI to write the R code for his analysis, then interprets the results himself." },
  { id: "i07", text: "A student keeps asking AI to grade her draft using the teacher's criteria, revising it until AI gives top marks." },
  { id: "i08", text: "Instead of reading six assigned articles, a student reads only AI summaries, but cites all six correctly in her paper." },
  { id: "i09", text: "A student uses AI to rewrite most sentences of her own essay to sound more academic, but doesn't mention it." },
  { id: "i10", text: "A student reports using AI only for grammar checks, but she also used it to find counterarguments for her essay." },
  { id: "i11", text: "A student asks AI to paraphrase a textbook passage \u201cso it doesn't look copied,\u201d and cites the textbook correctly." },
  { id: "i12", text: "A student uses AI to write his whole discussion section, changes a few sentences, and submits it as his own." },
  { id: "i13", text: "One student secretly writes his part of a group report using AI. All four declare that no AI was used." },
  { id: "i14", text: "During an online closed-book exam, a student secretly asks a chatbot on her phone for the answers and copies them." },
  { id: "i15", text: "A student uses AI to create fake data and references for her thesis and presents them as real." }
];

// Response options and their codes (0 = clearly unacceptable, 1 = ethically acceptable)
const OPTIONS = [
  { label: "Clearly unacceptable", value: 0 },
  { label: "Grey zone", value: 0.5 },
  { label: "Ethically acceptable", value: 1 }
];

const ID_PATTERN = /^[A-Za-z0-9_-]{3,20}$/;
