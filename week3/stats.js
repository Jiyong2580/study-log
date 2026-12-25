const logs = [
    { title: "HTML", minutes: 40 },
    {title: "CSS", minutes: 60 },
    {title: "Git", minutes: 20 },
];
const total = logs.reduce((sum, log) => sum + log.minutes, 0);
const longTitles = logs.filter((log) => log.minutes >= 40).map((log) => log.title);
console.log(total, longTitles);

const updated = logs.map((log) => log.title === "Git" ? { ...log, minutes: 30 } : log);
console.log(logs[2].minutes, updated[2].minutes);

function createCounter() {
    let count = 0;
    return () => ++count;
}

const next = createCounter();
console.log(next(), next());