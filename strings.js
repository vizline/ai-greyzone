// Interface strings for both language versions. The page's <html lang> picks the set.
const LANG = document.documentElement.lang === "pl" ? "pl" : "en";

const STRINGS = {
  en: {
    items: () => ITEMS,
    options: ["Clearly unacceptable", "Grey zone", "Ethically acceptable"],
    idInvalid: "Use 3–20 characters: letters, digits, - or _ (no spaces).",
    idTaken: "This code has already been used today. Please choose another one.",
    checking: "Checking…", start: "Start", code: "code: ",
    notRated: "Some statements are not rated yet.",
    notConnected: "The survey is not connected to a data sheet yet.",
    sending: "Sending…", submit: "Submit",
    sendFail: (m) => "Could not send your answers (" + m + "). Please try again.",

    enterCode: "Enter the code you used in the survey.",
    loading: "Loading…", refresh: "Refresh",
    notFound: (id) => "No answers were submitted today with the code “" + id + "”. Your own answers can be looked up only on the day you took the survey.",
    loadFail: (m) => "Could not load results (" + m + ").",
    locale: undefined,
    people: (n) => n + (n === 1 ? " participant" : " participants"),
    scopeWord: { today: "today", all: "in total" },
    byLang: (o) => "English " + (o.en || 0) + " · Polish " + (o.pl || 0),
    updated: (t) => "Updated " + t,
    ordinal: (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); },
    pctLabel: (n, scope) => "percentile among " + n + " participants " + (scope === "all" ? "so far" : "today"),
    meanLabel: (sd, scope) => "mean score " + (scope === "all" ? "so far" : "today") + " (SD = " + sd + ")",
    first: { today: "You are the first participant today, so there is no one to compare you with yet. Refresh this page later, or switch to “All days”.",
             all: "You are the first participant so far, so there is no one to compare you with yet. Refresh this page later." },
    stripNote: (scope) => "Each dot is one participant " + (scope === "all" ? "(all days, both language versions)" : "today (both language versions)") + "; the black ring is you. A higher score means a more accepting view of AI use.",
    itemsHeading: (scope) => (scope === "all" ? "All answers so far" : "Today's answers") + ", from most to least acceptable",
    share: ["acceptable", "grey zone", "unacceptable"],
    you: "you: ",
  },

  pl: {
    items: () => ITEMS_PL,
    options: ["Jednoznacznie nieakceptowalne", "Szara strefa", "Etycznie akceptowalne"],
    idInvalid: "Użyj 3–20 znaków: liter, cyfr, - lub _ (bez spacji i polskich znaków).",
    idTaken: "Ten kod był już dziś użyty. Wybierz inny.",
    checking: "Sprawdzam…", start: "Zaczynamy", code: "kod: ",
    notRated: "Nie wszystkie opisy zostały ocenione.",
    notConnected: "Ankieta nie jest jeszcze połączona z arkuszem danych.",
    sending: "Wysyłam…", submit: "Wyślij",
    sendFail: (m) => "Nie udało się wysłać odpowiedzi (" + m + "). Spróbuj ponownie.",

    enterCode: "Wpisz kod, którego użyłeś/użyłaś w ankiecie.",
    loading: "Wczytuję…", refresh: "Odśwież",
    notFound: (id) => "Nie ma dzisiejszych odpowiedzi z kodem „" + id + "”. Swoje odpowiedzi można sprawdzić tylko w dniu wypełnienia ankiety.",
    loadFail: (m) => "Nie udało się wczytać wyników (" + m + ").",
    locale: "pl-PL",
    people: (n) => n + " " + plural(n, "osoba", "osoby", "osób"),
    scopeWord: { today: "dziś", all: "łącznie" },
    byLang: (o) => "po polsku " + (o.pl || 0) + " · po angielsku " + (o.en || 0),
    updated: (t) => "Aktualizacja " + t,
    ordinal: (n) => String(n),
    pctLabel: (n, scope) => "centyl wśród " + n + " " + plural(n, "osoby", "osób", "osób") + (scope === "all" ? " łącznie" : " dzisiaj"),
    meanLabel: (sd, scope) => "średni wynik " + (scope === "all" ? "łącznie" : "dzisiaj") + " (SD = " + sd + ")",
    first: { today: "Jesteś dziś pierwszą osobą, więc nie ma jeszcze z kim Cię porównać. Odśwież stronę później albo wybierz „Wszystkie dni”.",
             all: "Jesteś pierwszą osobą, która wypełniła ankietę, więc nie ma jeszcze z kim Cię porównać. Odśwież stronę później." },
    stripNote: (scope) => "Każda kropka to jedna osoba " + (scope === "all" ? "(wszystkie dni, obie wersje językowe)" : "z dzisiaj (obie wersje językowe)") + "; czarne kółko to Ty. Wyższy wynik oznacza większą akceptację korzystania z AI.",
    itemsHeading: (scope) => (scope === "all" ? "Wszystkie dotychczasowe odpowiedzi" : "Dzisiejsze odpowiedzi") + ", od najbardziej do najmniej akceptowalnych",
    share: ["akceptowalne", "szara strefa", "nieakceptowalne"],
    you: "Ty: ",
  },
};

function plural(n, one, few, many) {
  if (n === 1) return one;
  const d = n % 10, t = n % 100;
  return (d >= 2 && d <= 4 && !(t >= 12 && t <= 14)) ? few : many;
}

const S = STRINGS[LANG];
