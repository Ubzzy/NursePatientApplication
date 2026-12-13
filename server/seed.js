// Creates demo accounts and sample data so visitors can try the app right away.
// Safe to run on every start: it only adds what is missing.
const moment = require("moment");
const User = require("./models/User");
const Tip = require("./models/Tip");
const VitalInformation = require("./models/VitalInformation");
const Alert = require("./models/Alert");
const Covid19 = require("./models/Covid19");

const DEMO_PASSWORD = "Demo1234!";

const demoUsers = [
    { firstName: "Nora", lastName: "Nurse", email: "nurse@demo.com", isNurse: true },
    { firstName: "Paul", lastName: "Patient", email: "patient@demo.com", isNurse: false },
    { firstName: "Amira", lastName: "Khan", email: "amira@demo.com", isNurse: false },
    { firstName: "Daniel", lastName: "Lee", email: "daniel@demo.com", isNurse: false },
];

const demoTips = [
    "Drink at least 8 glasses of water a day to stay hydrated.",
    "A 30 minute walk five days a week lowers your risk of heart disease.",
    "Aim for 7 to 9 hours of sleep. Your heart repairs itself while you rest.",
    "Swap salty snacks for fruit or nuts to help keep your blood pressure down.",
    "Take your medication at the same time every day so you never miss a dose.",
    "Stretch for five minutes every hour if you sit for long periods.",
];

// [restingBP, cholesterol, maxHR, chestPain, fbs, restecg, exang, oldpeak, slope, thal, target]
const sampleVitals = [
    ["132", "241", "150", "1", "0", "1", "0", "1.2", "1", "2", "0"],
    ["128", "236", "158", "1", "0", "1", "0", "0.8", "2", "2", "0"],
    ["138", "252", "144", "2", "1", "1", "1", "1.6", "1", "3", "1"],
    ["124", "229", "162", "0", "0", "0", "0", "0.4", "2", "2", "0"],
];

async function ensureUser(data) {
    let user = await User.findOne({ email: data.email }).exec();
    if (!user) {
        user = await new User({ ...data, password: DEMO_PASSWORD }).save();
    }
    return user;
}

module.exports = async function seedDemoData() {
    try {
        const users = [];
        for (const data of demoUsers) users.push(await ensureUser(data));
        const demoPatients = users.filter((u) => !u.isNurse);

        if ((await Tip.countDocuments().exec()) < 3) {
            await Tip.insertMany(demoTips.map((message) => ({ message, createdBy: "Nora Nurse" })));
        }

        for (const [i, patient] of demoPatients.entries()) {
            const count = await VitalInformation.countDocuments({ userId: patient._id }).exec();
            if (count > 0) continue;
            const rows = sampleVitals.slice(0, 4 - i);
            await VitalInformation.insertMany(rows.map((v, day) => ({
                userId: patient._id,
                recordDate: moment().subtract((rows.length - day) * 7, "days").format("DD-MM-YYYY"),
                trestbps: v[0], chol: v[1], thalch: v[2], cp: v[3], fps: v[4], restecg: v[5],
                exang: v[6], oldpeak: v[7], slope: v[8], thal: v[9], target: v[10],
            })));
        }

        if ((await Alert.countDocuments({ status: "open" }).exec()) === 0) {
            const p = demoPatients[1];
            await new Alert({
                userId: p._id,
                userName: p.firstName + " " + p.lastName,
                status: "open",
                alertedOn: moment().subtract(20, "minutes").format("DD-MM-YYYY hh:mm A"),
            }).save();
        }

        if ((await Covid19.countDocuments().exec()) === 0) {
            await Covid19.insertMany([
                { firstName: "Daniel", lastName: "Lee", symptoms: ["fever", "cough", "fatigue"], submittedOn: moment().subtract(1, "days").format("DD-MM-YYYY") },
                { firstName: "Amira", lastName: "Khan", symptoms: ["headache"], submittedOn: moment().subtract(3, "days").format("DD-MM-YYYY") },
            ]);
        }
        console.log("Demo data ready");
    } catch (e) {
        console.log("Demo data error: " + e.message);
    }
};
