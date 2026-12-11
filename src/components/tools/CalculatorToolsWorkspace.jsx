import { useState } from "react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

const UNIT_GROUPS = {
  length: {
    labelEn: "Length",
    labelHi: "लंबाई",
    units: {
      m: { label: "Meters (m)", toBase: 1 },
      km: { label: "Kilometers (km)", toBase: 1000 },
      cm: { label: "Centimeters (cm)", toBase: 0.01 },
      mm: { label: "Millimeters (mm)", toBase: 0.001 },
      mi: { label: "Miles (mi)", toBase: 1609.344 },
      ft: { label: "Feet (ft)", toBase: 0.3048 },
      in: { label: "Inches (in)", toBase: 0.0254 },
    },
  },
  weight: {
    labelEn: "Weight / Mass",
    labelHi: "वज़न",
    units: {
      kg: { label: "Kilograms (kg)", toBase: 1 },
      g: { label: "Grams (g)", toBase: 0.001 },
      mg: { label: "Milligrams (mg)", toBase: 0.000001 },
      lb: { label: "Pounds (lb)", toBase: 0.45359237 },
      oz: { label: "Ounces (oz)", toBase: 0.0283495231 },
    },
  },
  data: {
    labelEn: "Digital Storage",
    labelHi: "डिजिटल डेटा",
    units: {
      MB: { label: "Megabytes (MB)", toBase: 1024 * 1024 },
      KB: { label: "Kilobytes (KB)", toBase: 1024 },
      B: { label: "Bytes (B)", toBase: 1 },
      GB: { label: "Gigabytes (GB)", toBase: 1024 ** 3 },
      TB: { label: "Terabytes (TB)", toBase: 1024 ** 4 },
    },
  },
  temperature: {
    labelEn: "Temperature",
    labelHi: "तापमान",
    units: {
      C: { label: "Celsius (°C)" },
      F: { label: "Fahrenheit (°F)" },
      K: { label: "Kelvin (K)" },
    },
  },
};

function convertTemperature(val, from, to) {
  let celsius = val;
  if (from === "F") celsius = ((val - 32) * 5) / 9;
  else if (from === "K") celsius = val - 273.15;

  if (to === "F") return (celsius * 9) / 5 + 32;
  if (to === "K") return celsius + 273.15;
  return celsius;
}

export default function CalculatorToolsWorkspace({ toolId, lang, text }) {
  const [loanAmount, setLoanAmount] = useState("500000");
  const [annualRate, setAnnualRate] = useState("8.5");
  const [tenureMonths, setTenureMonths] = useState("60");
  const [emiResult, setEmiResult] = useState(null);
  const [emiError, setEmiError] = useState("");

  const [dob, setDob] = useState("2002-01-01");
  const [targetDate, setTargetDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [ageResult, setAgeResult] = useState(null);
  const [ageError, setAgeError] = useState("");

  const [pctValue, setPctValue] = useState("18");
  const [baseValue, setBaseValue] = useState("2500");
  const [compareValue, setCompareValue] = useState("3000");
  const [pctResult, setPctResult] = useState(null);
  const [pctError, setPctError] = useState("");

  const [gstAmount, setGstAmount] = useState("10000");
  const [gstRate, setGstRate] = useState("18");
  const [gstMode, setGstMode] = useState("exclusive");
  const [gstResult, setGstResult] = useState(null);
  const [gstError, setGstError] = useState("");

  const [sipMonthly, setSipMonthly] = useState("5000");
  const [sipReturnRate, setSipReturnRate] = useState("12");
  const [sipYears, setSipYears] = useState("10");
  const [sipResult, setSipResult] = useState(null);
  const [sipError, setSipError] = useState("");

  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState("2026-12-31");
  const [includeEndDay, setIncludeEndDay] = useState(false);
  const [dateDiffResult, setDateDiffResult] = useState(null);
  const [dateDiffError, setDateDiffError] = useState("");

  const [bmiSex, setBmiSex] = useState("male");
  const [bmiAge, setBmiAge] = useState("22");
  const [bmiWeightKg, setBmiWeightKg] = useState("60");
  const [bmiHeightCm, setBmiHeightCm] = useState("170");
  const [bmiActivity, setBmiActivity] = useState("1.375");
  const [bmiResult, setBmiResult] = useState(null);
  const [bmiError, setBmiError] = useState("");

  const [unitCategory, setUnitCategory] = useState("length");
  const [unitVal, setUnitVal] = useState("10");
  const [unitFrom, setUnitFrom] = useState("km");
  const [unitTo, setUnitTo] = useState("mi");

  const [ciPrincipal, setCiPrincipal] = useState("10000");
  const [ciMonthlyAdd, setCiMonthlyAdd] = useState("200");
  const [ciRate, setCiRate] = useState("8");
  const [ciYears, setCiYears] = useState("10");
  const [ciFreq, setCiFreq] = useState("12");
  const [ciResult, setCiResult] = useState(null);
  const [ciError, setCiError] = useState("");

  const [dmCost, setDmCost] = useState("500");
  const [dmPrice, setDmPrice] = useState("800");
  const [dmDiscountPct, setDmDiscountPct] = useState("15");
  const [dmResult, setDmResult] = useState(null);
  const [dmError, setDmError] = useState("");

  const [billTotal, setBillTotal] = useState("1200");
  const [tipPct, setTipPct] = useState("10");
  const [splitPeople, setSplitPeople] = useState("4");
  const [tipResult, setTipResult] = useState(null);
  const [tipError, setTipError] = useState("");

  const [homePrice, setHomePrice] = useState("400000");
  const [downPayment, setDownPayment] = useState("80000");
  const [mortRate, setMortRate] = useState("6.5");
  const [mortYears, setMortYears] = useState("30");
  const [mortResult, setMortResult] = useState(null);
  const [mortError, setMortError] = useState("");

  const [depositType, setDepositType] = useState("fd");
  const [depAmount, setDepAmount] = useState("100000");
  const [depRate, setDepRate] = useState("7.0");
  const [depYears, setDepYears] = useState("5");
  const [depResult, setDepResult] = useState(null);
  const [depError, setDepError] = useState("");

  const [salInputVal, setSalInputVal] = useState("25");
  const [salInputPeriod, setSalInputPeriod] = useState("hourly");
  const [salHoursWeek, setSalHoursWeek] = useState("40");

  const [gpaMode, setGpaMode] = useState("cgpa10");
  const [gpaScore, setGpaScore] = useState("8.4");

  const [tzDateTime, setTzDateTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [targetZone, setTargetZone] = useState("America/New_York");

  const [distKm, setDistKm] = useState("150");
  const [mileageKmpl, setMileageKmpl] = useState("45");
  const [fuelPrice, setFuelPrice] = useState("105");

  const [romanInput, setRomanInput] = useState("2026");

  const [focusMins, setFocusMins] = useState("25");
  const [breakMins, setBreakMins] = useState("5");

  const [watts, setWatts] = useState("1500");
  const [hoursDay, setHoursDay] = useState("4");
  const [unitRate, setUnitRate] = useState("8");

  const [wtKg, setWtKg] = useState("60");
  const [exMins, setExMins] = useState("30");

  const [lastPeriod, setLastPeriod] = useState(() => new Date().toISOString().slice(0, 10));
  const [cycleLen, setCycleLen] = useState("28");

  const [elapsedSec, setElapsedSec] = useState("0");

  if (toolId === "timezone-converter") {
    const parsed = new Date(tzDateTime);
    const valid = tzDateTime && !Number.isNaN(parsed.getTime());
    const convertedStr = valid
      ? new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-US", {
          timeZone: targetZone,
          dateStyle: "medium",
          timeStyle: "short",
        }).format(parsed)
      : "—";

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Local Date & Time" : "स्थानीय तारीख व समय"}</label>
            <input
              type="datetime-local"
              value={tzDateTime}
              onChange={(e) => setTzDateTime(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Target Timezone" : "लक्ष्य टाइमज़ोन"}</label>
            <select
              className="select-input"
              value={targetZone}
              onChange={(e) => setTargetZone(e.target.value)}
            >
              <option value="Asia/Kolkata">India (IST — Asia/Kolkata)</option>
              <option value="America/New_York">US East (EST/EDT — New York)</option>
              <option value="America/Los_Angeles">US West (PST/PDT — Los Angeles)</option>
              <option value="Europe/London">UK (GMT/BST — London)</option>
              <option value="Australia/Sydney">Australia (AEST/AEDT — Sydney)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{convertedStr}</strong>
            <span>{targetZone}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "fuel-trip-calculator") {
    const d = Math.max(0, parseFloat(distKm) || 0);
    const m = Math.max(0.1, parseFloat(mileageKmpl) || 1);
    const p = Math.max(0, parseFloat(fuelPrice) || 0);
    const litersNeeded = d / m;
    const totalCost = litersNeeded * p;

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Distance (km)" : "दूरी (km)"}</label>
            <input
              type="number"
              min="0"
              step="any"
              value={distKm}
              onChange={(e) => setDistKm(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Mileage (km / liter)" : "माइलेज (km / लीटर)"}</label>
            <input
              type="number"
              min="0.1"
              step="any"
              value={mileageKmpl}
              onChange={(e) => setMileageKmpl(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Fuel Price (per liter)" : "ईंधन दर (प्रति लीटर)"}</label>
            <input
              type="number"
              min="0"
              step="any"
              value={fuelPrice}
              onChange={(e) => setFuelPrice(e.target.value)}
            />
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{litersNeeded.toFixed(2)} L</strong>
            <span>{lang === "en" ? "Fuel Required" : "ज़रूरी ईंधन"}</span>
          </div>
          <div className="stat-box">
            <strong>{totalCost.toFixed(2)}</strong>
            <span>{lang === "en" ? "Estimated Fuel Cost" : "अनुमानित ईंधन खर्च"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "roman-numeral-converter") {
    const romanMap = [
      [1000, "M"],
      [900, "CM"],
      [500, "D"],
      [400, "CD"],
      [100, "C"],
      [90, "XC"],
      [50, "L"],
      [40, "XL"],
      [10, "X"],
      [9, "IX"],
      [5, "V"],
      [4, "IV"],
      [1, "I"],
    ];

    const trimmed = romanInput.trim().toUpperCase();
    let displayVal = "—";
    if (/^\d+$/.test(trimmed)) {
      let num = Number(trimmed);
      if (num >= 1 && num <= 3999) {
        let out = "";
        for (const [val, sym] of romanMap) {
          while (num >= val) {
            out += sym;
            num -= val;
          }
        }
        displayVal = out;
      } else {
        displayVal = lang === "en" ? "Range: 1–3999" : "सीमा: 1–3999";
      }
    } else if (/^[MDCLXVI]+$/.test(trimmed)) {
      const vals = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
      let sum = 0;
      for (let i = 0; i < trimmed.length; i += 1) {
        const cur = vals[trimmed[i]] || 0;
        const next = vals[trimmed[i + 1]] || 0;
        sum += cur < next ? -cur : cur;
      }
      displayVal = sum > 0 ? String(sum) : "—";
    }

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en" ? "Number (1–3999) or Roman Numeral" : "संख्या (1–3999) या रोमन अंक"}
          </label>
          <input type="text" value={romanInput} onChange={(e) => setRomanInput(e.target.value)} />
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{displayVal}</strong>
            <span>{lang === "en" ? "Converted Value" : "रूपांतरित मान"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "pomodoro-timer") {
    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Focus Block (Minutes)" : "फ़ोकस समय (मिनट)"}</label>
            <input
              type="number"
              min="1"
              max="180"
              value={focusMins}
              onChange={(e) => setFocusMins(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Short Break (Minutes)" : "ब्रेक समय (मिनट)"}</label>
            <input
              type="number"
              min="1"
              max="60"
              value={breakMins}
              onChange={(e) => setBreakMins(e.target.value)}
            />
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{Number(focusMins) || 25}:00</strong>
            <span>{lang === "en" ? "Focus Session" : "फ़ोकस सेशन"}</span>
          </div>
          <div className="stat-box">
            <strong>{Number(breakMins) || 5}:00</strong>
            <span>{lang === "en" ? "Break Session" : "ब्रेक सेशन"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "electricity-bill-calc") {
    const w = Math.max(0, parseFloat(watts) || 0);
    const h = Math.max(0, parseFloat(hoursDay) || 0);
    const r = Math.max(0, parseFloat(unitRate) || 0);
    const monthlyKwh = (w * h * 30) / 1000;
    const monthlyCost = monthlyKwh * r;

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Appliance Power (Watts)" : "उपकरण पावर (Watts)"}</label>
            <input type="number" min="0" value={watts} onChange={(e) => setWatts(e.target.value)} />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Usage / Day (Hours)" : "दैनिक उपयोग (घंटे)"}</label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={hoursDay}
              onChange={(e) => setHoursDay(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Rate per Unit (kWh)" : "प्रति यूनिट दर (kWh)"}</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={unitRate}
              onChange={(e) => setUnitRate(e.target.value)}
            />
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{monthlyKwh.toFixed(2)} kWh</strong>
            <span>{lang === "en" ? "Est. Monthly Units" : "मासिक यूनिट अनुमान"}</span>
          </div>
          <div className="stat-box">
            <strong>{monthlyCost.toFixed(2)}</strong>
            <span>{lang === "en" ? "Est. Monthly Cost" : "मासिक खर्च अनुमान"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "water-intake-calc") {
    const w = Math.max(10, parseFloat(wtKg) || 60);
    const ex = Math.max(0, parseFloat(exMins) || 0);
    const liters = (w * 0.033 + (ex / 30) * 0.35).toFixed(2);

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Body Weight (kg)" : "शरीर का वज़न (kg)"}</label>
            <input
              type="number"
              min="10"
              max="350"
              value={wtKg}
              onChange={(e) => setWtKg(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>
              {lang === "en" ? "Exercise Duration (mins/day)" : "व्यायाम समय (मिनट/दिन)"}
            </label>
            <input
              type="number"
              min="0"
              max="300"
              value={exMins}
              onChange={(e) => setExMins(e.target.value)}
            />
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{liters} L / day</strong>
            <span>{lang === "en" ? "General Water Estimate" : "दैनिक पानी अनुमान"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "ovulation-cycle-estimator") {
    const start = new Date(`${lastPeriod}T00:00:00`);
    const len = Math.max(20, Math.min(45, parseInt(cycleLen, 10) || 28));
    const validDate = lastPeriod && !Number.isNaN(start.getTime());

    const nextPeriodStr = validDate
      ? new Date(start.getTime() + len * 86400000).toISOString().slice(0, 10)
      : "—";
    const ovulStr = validDate
      ? new Date(start.getTime() + (len - 14) * 86400000).toISOString().slice(0, 10)
      : "—";

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>
              {lang === "en" ? "Last Period Start Date" : "पिछले चक्र की पहली तारीख"}
            </label>
            <input
              type="date"
              value={lastPeriod}
              onChange={(e) => setLastPeriod(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>
              {lang === "en" ? "Average Cycle Length (Days)" : "औसत चक्र अवधि (दिन)"}
            </label>
            <input
              type="number"
              min="20"
              max="45"
              value={cycleLen}
              onChange={(e) => setCycleLen(e.target.value)}
            />
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{ovulStr}</strong>
            <span>{lang === "en" ? "Est. Ovulation Date" : "अनुमानित ओव्यूलेशन तारीख"}</span>
          </div>
          <div className="stat-box">
            <strong>{nextPeriodStr}</strong>
            <span>{lang === "en" ? "Est. Next Cycle Start" : "अगली अनुमानित तारीख"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "stopwatch-lap-timer") {
    const secs = Math.max(0, parseFloat(elapsedSec) || 0);
    const mins = Math.floor(secs / 60);
    const rem = (secs % 60).toFixed(1);

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en" ? "Elapsed Time in Seconds (Sample / Manual)" : "बीता हुआ समय (सेकंड में)"}
          </label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={elapsedSec}
            onChange={(e) => setElapsedSec(e.target.value)}
          />
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <strong>{`${String(mins).padStart(2, "0")}:${String(rem).padStart(4, "0")}`}</strong>
            <span>{lang === "en" ? "MM:SS Format" : "मिनट:सेकंड"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "mortgage-calculator") {
    const handleCalcMortgage = (e) => {
      e.preventDefault();
      setMortError("");
      const price = parseFloat(homePrice);
      const down = parseFloat(downPayment) || 0;
      const rate = parseFloat(mortRate);
      const yrs = parseFloat(mortYears);

      if (
        !price ||
        price <= 0 ||
        down < 0 ||
        down >= price ||
        Number.isNaN(rate) ||
        rate < 0 ||
        !yrs ||
        yrs <= 0
      ) {
        setMortResult(null);
        setMortError(
          lang === "en"
            ? "Enter valid home price, down payment (< price), interest rate, and years."
            : "कृपया सही घर मूल्य, डाउन पेमेंट, ब्याज दर और अवधि लिखें।"
        );
        return;
      }

      const principal = price - down;
      const months = Math.round(yrs * 12);
      const r = rate / 100 / 12;
      const monthly =
        r === 0
          ? principal / months
          : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
      const totalPaid = monthly * months;
      const totalInterest = totalPaid - principal;

      setMortResult({
        loanPrincipal: principal.toFixed(2),
        monthly: monthly.toFixed(2),
        totalInterest: totalInterest.toFixed(2),
        totalPaid: totalPaid.toFixed(2),
      });
    };

    return (
      <div>
        <form onSubmit={handleCalcMortgage}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Home / Property Price" : "संपत्ति का मूल्य"}</label>
              <input
                type="number"
                step="any"
                value={homePrice}
                onChange={(e) => setHomePrice(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Down Payment" : "डाउन पेमेंट"}</label>
              <input
                type="number"
                step="any"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
              />
            </div>
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Annual Interest Rate (%)" : "वार्षिक ब्याज दर (%)"}</label>
              <input
                type="number"
                step="0.01"
                value={mortRate}
                onChange={(e) => setMortRate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Loan Term (Years)" : "लोन अवधि (वर्ष)"}</label>
              <input
                type="number"
                min="1"
                max="50"
                value={mortYears}
                onChange={(e) => setMortYears(e.target.value)}
              />
            </div>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate Mortgage" : "मॉर्गेज किस्त निकालें"}
            </button>
            <WorkspaceToolbar
              onClear={() => {
                setHomePrice("400000");
                setDownPayment("80000");
                setMortRate("6.5");
                setMortYears("30");
                setMortResult(null);
                setMortError("");
              }}
              clearLabel={text.clearBtn}
            />
          </div>
        </form>

        {mortError && <p className="error-text">{mortError}</p>}

        {mortResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{mortResult.monthly}</strong>
              <span>{lang === "en" ? "Monthly Payment" : "मासिक भुगतान"}</span>
            </div>
            <div className="stat-box">
              <strong>{mortResult.loanPrincipal}</strong>
              <span>{lang === "en" ? "Loan Amount" : "लोन मूलधन"}</span>
            </div>
            <div className="stat-box">
              <strong>{mortResult.totalInterest}</strong>
              <span>{lang === "en" ? "Total Interest" : "कुल ब्याज"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "fd-rd-calculator") {
    const handleCalcDeposit = (e) => {
      e.preventDefault();
      setDepError("");
      const amt = parseFloat(depAmount);
      const rate = parseFloat(depRate);
      const yrs = parseFloat(depYears);

      if (!amt || amt <= 0 || Number.isNaN(rate) || rate < 0 || !yrs || yrs <= 0) {
        setDepResult(null);
        setDepError(
          lang === "en"
            ? "Enter valid positive deposit amount, interest rate %, and tenure in years."
            : "कृपया सही जमा राशि, ब्याज दर % और वर्षों की अवधि लिखें।"
        );
        return;
      }

      const r = rate / 100;
      if (depositType === "fd") {
        const maturity = amt * (1 + r / 4) ** (4 * yrs);
        setDepResult({
          invested: amt.toFixed(2),
          interest: (maturity - amt).toFixed(2),
          maturity: maturity.toFixed(2),
        });
      } else {
        const months = Math.round(yrs * 12);
        const invested = amt * months;
        let maturity = 0;
        for (let m = 0; m < months; m += 1) {
          const remYears = (months - m) / 12;
          maturity += amt * (1 + r / 4) ** (4 * remYears);
        }
        setDepResult({
          invested: invested.toFixed(2),
          interest: Math.max(0, maturity - invested).toFixed(2),
          maturity: maturity.toFixed(2),
        });
      }
    };

    return (
      <div>
        <form onSubmit={handleCalcDeposit}>
          <div className="form-group">
            <label>{lang === "en" ? "Deposit Type" : "जमा प्रकार"}</label>
            <select
              className="select-input"
              value={depositType}
              onChange={(e) => {
                setDepositType(e.target.value);
                setDepResult(null);
              }}
            >
              <option value="fd">
                {lang === "en"
                  ? "Fixed Deposit (FD — Lump Sum)"
                  : "फ़िक्स्ड डिपॉज़िट (FD — एकमुश्त)"}
              </option>
              <option value="rd">
                {lang === "en"
                  ? "Recurring Deposit (RD — Monthly)"
                  : "रेकरिंग डिपॉज़िट (RD — मासिक)"}
              </option>
            </select>
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>
                {depositType === "fd"
                  ? lang === "en"
                    ? "Total Deposit Amount"
                    : "कुल जमा राशि"
                  : lang === "en"
                    ? "Monthly Installment"
                    : "मासिक किस्त राशि"}
              </label>
              <input
                type="number"
                step="any"
                value={depAmount}
                onChange={(e) => setDepAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Annual Interest Rate (%)" : "वार्षिक ब्याज दर (%)"}</label>
              <input
                type="number"
                step="0.05"
                value={depRate}
                onChange={(e) => setDepRate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Tenure (Years)" : "अवधि (वर्ष)"}</label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="40"
              value={depYears}
              onChange={(e) => setDepYears(e.target.value)}
            />
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate Maturity" : "परिपक्वता राशि निकालें"}
            </button>
            <WorkspaceToolbar
              onClear={() => {
                setDepAmount("100000");
                setDepRate("7.0");
                setDepYears("5");
                setDepResult(null);
                setDepError("");
              }}
              clearLabel={text.clearBtn}
            />
          </div>
        </form>

        {depError && <p className="error-text">{depError}</p>}

        {depResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{depResult.invested}</strong>
              <span>{lang === "en" ? "Total Deposited" : "कुल जमा"}</span>
            </div>
            <div className="stat-box">
              <strong>{depResult.interest}</strong>
              <span>{lang === "en" ? "Total Interest" : "कुल ब्याज"}</span>
            </div>
            <div className="stat-box">
              <strong>{depResult.maturity}</strong>
              <span>{lang === "en" ? "Maturity Value" : "कुल परिपक्वता राशि"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "salary-hourly-converter") {
    const val = Math.max(0, parseFloat(salInputVal) || 0);
    const hrs = Math.max(1, Math.min(168, parseFloat(salHoursWeek) || 40));

    let hourly = val;
    if (salInputPeriod === "daily") hourly = val / (hrs / 5);
    else if (salInputPeriod === "weekly") hourly = val / hrs;
    else if (salInputPeriod === "monthly") hourly = (val * 12) / (hrs * 52);
    else if (salInputPeriod === "annual") hourly = val / (hrs * 52);

    const daily = hourly * (hrs / 5);
    const weekly = hourly * hrs;
    const monthly = (hourly * hrs * 52) / 12;
    const annual = hourly * hrs * 52;

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Pay Amount" : "वेतन राशि"}</label>
            <input
              type="number"
              step="any"
              min="0"
              value={salInputVal}
              onChange={(e) => setSalInputVal(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Pay Frequency" : "वेतन अवधि"}</label>
            <select
              className="select-input"
              value={salInputPeriod}
              onChange={(e) => setSalInputPeriod(e.target.value)}
            >
              <option value="hourly">{lang === "en" ? "Hourly" : "प्रति घंटा"}</option>
              <option value="daily">{lang === "en" ? "Daily" : "दैनिक"}</option>
              <option value="weekly">{lang === "en" ? "Weekly" : "साप्ताहिक"}</option>
              <option value="monthly">{lang === "en" ? "Monthly" : "मासिक"}</option>
              <option value="annual">{lang === "en" ? "Annual (Yearly)" : "वार्षिक"}</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Working Hours per Week" : "प्रति सप्ताह कार्य घंटे"}</label>
          <input
            type="number"
            min="1"
            max="168"
            value={salHoursWeek}
            onChange={(e) => setSalHoursWeek(e.target.value)}
          />
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>{hourly.toFixed(2)}</strong>
            <span>{lang === "en" ? "Hourly" : "प्रति घंटा"}</span>
          </div>
          <div className="stat-box">
            <strong>{daily.toFixed(2)}</strong>
            <span>{lang === "en" ? "Daily" : "दैनिक"}</span>
          </div>
          <div className="stat-box">
            <strong>{weekly.toFixed(2)}</strong>
            <span>{lang === "en" ? "Weekly" : "साप्ताहिक"}</span>
          </div>
          <div className="stat-box">
            <strong>{monthly.toFixed(2)}</strong>
            <span>{lang === "en" ? "Monthly" : "मासिक"}</span>
          </div>
          <div className="stat-box">
            <strong>{annual.toFixed(2)}</strong>
            <span>{lang === "en" ? "Annual" : "वार्षिक"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "gpa-cgpa-converter") {
    const score = parseFloat(gpaScore);
    let pctOut = "—";
    let scale4Out = "—";
    let scale10Out = "—";
    let gpaErr = "";

    if (!Number.isNaN(score) && score >= 0) {
      if (gpaMode === "cgpa10") {
        if (score > 10) {
          gpaErr =
            lang === "en"
              ? "10-point CGPA cannot exceed 10."
              : "10-पॉइंट CGPA 10 से अधिक नहीं हो सकता।";
        } else {
          scale10Out = score.toFixed(2);
          pctOut = `${Math.min(100, score * 9.5).toFixed(2)}%`;
          scale4Out = ((score / 10) * 4).toFixed(2);
        }
      } else if (gpaMode === "gpa4") {
        if (score > 4) {
          gpaErr =
            lang === "en"
              ? "4.0 GPA cannot exceed 4.0."
              : "4.0 GPA 4.0 से अधिक नहीं हो सकता।";
        } else {
          scale4Out = score.toFixed(2);
          scale10Out = ((score / 4) * 10).toFixed(2);
          pctOut = `${((score / 4) * 100).toFixed(2)}%`;
        }
      } else if (score > 100) {
        gpaErr =
          lang === "en" ? "Percentage cannot exceed 100%." : "प्रतिशत 100% से अधिक नहीं हो सकता।";
      } else {
        pctOut = `${score.toFixed(2)}%`;
        scale10Out = Math.min(10, score / 9.5).toFixed(2);
        scale4Out = ((score / 100) * 4).toFixed(2);
      }
    }

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Input Scale" : "इनपुट स्केल"}</label>
            <select
              className="select-input"
              value={gpaMode}
              onChange={(e) => setGpaMode(e.target.value)}
            >
              <option value="cgpa10">CGPA (10-Point Scale)</option>
              <option value="gpa4">GPA (4.0 Scale)</option>
              <option value="percent">Percentage (%)</option>
            </select>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Score Value" : "अंक / ग्रेड मान"}</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={gpaScore}
              onChange={(e) => setGpaScore(e.target.value)}
            />
          </div>
        </div>

        {gpaErr && <p className="error-text">{gpaErr}</p>}

        {!gpaErr && (
          <div className="stats-grid">
            <div className="stat-box">
              <strong>{pctOut}</strong>
              <span>{lang === "en" ? "Est. Percentage" : "अनुमानित प्रतिशत"}</span>
            </div>
            <div className="stat-box">
              <strong>{scale10Out} / 10</strong>
              <span>CGPA (10 Scale)</span>
            </div>
            <div className="stat-box">
              <strong>{scale4Out} / 4.0</strong>
              <span>GPA (4.0 Scale)</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "unit-converter") {
    const group = UNIT_GROUPS[unitCategory] || UNIT_GROUPS.length;
    const unitKeys = Object.keys(group.units);
    const activeFrom = unitKeys.includes(unitFrom) ? unitFrom : unitKeys[0];
    const activeTo = unitKeys.includes(unitTo) ? unitTo : unitKeys[1] || unitKeys[0];

    const numVal = parseFloat(unitVal);
    let convertedDisplay = "—";
    if (!Number.isNaN(numVal)) {
      if (unitCategory === "temperature") {
        convertedDisplay = convertTemperature(numVal, activeFrom, activeTo).toFixed(4);
      } else {
        const baseVal = numVal * group.units[activeFrom].toBase;
        const outVal = baseVal / group.units[activeTo].toBase;
        convertedDisplay = Number(outVal.toPrecision(8)).toString();
      }
    }

    const handleCategorySwitch = (nextCat) => {
      setUnitCategory(nextCat);
      const keys = Object.keys(UNIT_GROUPS[nextCat].units);
      setUnitFrom(keys[0]);
      setUnitTo(keys[1] || keys[0]);
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Measurement Category" : "माप श्रेणी"}</label>
          <select
            className="select-input"
            value={unitCategory}
            onChange={(e) => handleCategorySwitch(e.target.value)}
          >
            {Object.entries(UNIT_GROUPS).map(([key, item]) => (
              <option key={key} value={key}>
                {lang === "en" ? item.labelEn : item.labelHi}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Value to Convert" : "मान लिखें"}</label>
          <input
            type="number"
            step="any"
            value={unitVal}
            onChange={(e) => setUnitVal(e.target.value)}
          />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "From Unit" : "किस यूनिट से"}</label>
            <select
              className="select-input"
              value={activeFrom}
              onChange={(e) => setUnitFrom(e.target.value)}
            >
              {unitKeys.map((u) => (
                <option key={u} value={u}>
                  {group.units[u].label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "To Unit" : "किस यूनिट में"}</label>
            <select
              className="select-input"
              value={activeTo}
              onChange={(e) => setUnitTo(e.target.value)}
            >
              {unitKeys.map((u) => (
                <option key={u} value={u}>
                  {group.units[u].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>{convertedDisplay}</strong>
            <span>{group.units[activeTo]?.label}</span>
          </div>
        </div>

        <WorkspaceToolbar onClear={() => setUnitVal("1")} clearLabel={text.clearBtn} />
      </div>
    );
  }

  if (toolId === "compound-interest-calc") {
    const handleCalcCi = (e) => {
      e.preventDefault();
      setCiError("");
      const p = parseFloat(ciPrincipal) || 0;
      const pmt = parseFloat(ciMonthlyAdd) || 0;
      const rPct = parseFloat(ciRate);
      const yrs = parseFloat(ciYears);
      const n = parseInt(ciFreq, 10) || 12;

      if (p < 0 || pmt < 0 || Number.isNaN(rPct) || rPct < 0 || !yrs || yrs <= 0) {
        setCiResult(null);
        setCiError(
          lang === "en"
            ? "Enter valid non-negative amounts, interest rate, and positive years."
            : "कृपया सही मूलधन, ब्याज दर और वर्षों की अवधि लिखें।"
        );
        return;
      }

      const r = rPct / 100;
      const totalMonths = Math.round(yrs * 12);
      const totalContributed = p + pmt * totalMonths;

      let balance = p;
      const effectiveMonthlyRate = r === 0 ? 0 : Math.pow(1 + r / n, n / 12) - 1;
      for (let m = 0; m < totalMonths; m += 1) {
        balance = (balance + pmt) * (1 + effectiveMonthlyRate);
      }

      const interestEarned = Math.max(0, balance - totalContributed);
      setCiResult({
        contributed: totalContributed.toFixed(2),
        interest: interestEarned.toFixed(2),
        finalBalance: balance.toFixed(2),
      });
    };

    return (
      <div>
        <form onSubmit={handleCalcCi}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Initial Principal" : "प्रारंभिक राशि"}</label>
              <input
                type="number"
                step="any"
                min="0"
                value={ciPrincipal}
                onChange={(e) => setCiPrincipal(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Monthly Contribution" : "मासिक जोड़"}</label>
              <input
                type="number"
                step="any"
                min="0"
                value={ciMonthlyAdd}
                onChange={(e) => setCiMonthlyAdd(e.target.value)}
              />
            </div>
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Annual Interest Rate (%)" : "वार्षिक ब्याज दर (%)"}</label>
              <input
                type="number"
                step="any"
                min="0"
                value={ciRate}
                onChange={(e) => setCiRate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Years" : "अवधि (वर्ष)"}</label>
              <input
                type="number"
                step="1"
                min="1"
                max="60"
                value={ciYears}
                onChange={(e) => setCiYears(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Compounding Frequency" : "चक्रवृद्धि आवृत्ति"}</label>
            <select
              className="select-input"
              value={ciFreq}
              onChange={(e) => setCiFreq(e.target.value)}
            >
              <option value="12">{lang === "en" ? "Monthly (12/yr)" : "मासिक (12/वर्ष)"}</option>
              <option value="4">{lang === "en" ? "Quarterly (4/yr)" : "तिमाही (4/वर्ष)"}</option>
              <option value="1">{lang === "en" ? "Annually (1/yr)" : "वार्षिक (1/वर्ष)"}</option>
            </select>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate Growth" : "ब्याज और कुल राशि निकालें"}
            </button>
            <WorkspaceToolbar
              onClear={() => {
                setCiPrincipal("10000");
                setCiMonthlyAdd("200");
                setCiRate("8");
                setCiYears("10");
                setCiFreq("12");
                setCiResult(null);
                setCiError("");
              }}
              clearLabel={text.clearBtn}
            />
          </div>
        </form>

        {ciError && <p className="error-text">{ciError}</p>}

        {ciResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{ciResult.contributed}</strong>
              <span>{lang === "en" ? "Total Contributed" : "कुल जमा राशि"}</span>
            </div>
            <div className="stat-box">
              <strong>{ciResult.interest}</strong>
              <span>{lang === "en" ? "Interest Earned" : "कुल ब्याज"}</span>
            </div>
            <div className="stat-box">
              <strong>{ciResult.finalBalance}</strong>
              <span>{lang === "en" ? "Future Balance" : "कुल अंतिम राशि"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "discount-margin-calc") {
    const handleCalcDm = (e) => {
      e.preventDefault();
      setDmError("");
      const cost = parseFloat(dmCost);
      const listPrice = parseFloat(dmPrice);
      const disc = parseFloat(dmDiscountPct) || 0;

      if (
        Number.isNaN(cost) ||
        cost < 0 ||
        Number.isNaN(listPrice) ||
        listPrice <= 0 ||
        disc < 0 ||
        disc > 100
      ) {
        setDmResult(null);
        setDmError(
          lang === "en"
            ? "Enter valid cost (>= 0), positive selling price, and discount (0–100%)."
            : "कृपया सही लागत, विक्रय मूल्य और 0–100% के बीच डिस्काउंट लिखें।"
        );
        return;
      }

      const discountAmount = (listPrice * disc) / 100;
      const finalSellPrice = listPrice - discountAmount;
      const profit = finalSellPrice - cost;
      const marginPct = finalSellPrice > 0 ? (profit / finalSellPrice) * 100 : 0;
      const markupPct = cost > 0 ? (profit / cost) * 100 : 0;

      setDmResult({
        finalSellPrice: finalSellPrice.toFixed(2),
        discountAmount: discountAmount.toFixed(2),
        profit: profit.toFixed(2),
        marginPct: marginPct.toFixed(2),
        markupPct: cost > 0 ? `${markupPct.toFixed(2)}%` : "N/A",
      });
    };

    return (
      <div>
        <form onSubmit={handleCalcDm}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Cost Price (COGS)" : "लागत मूल्य (Cost)"}</label>
              <input
                type="number"
                step="any"
                min="0"
                value={dmCost}
                onChange={(e) => setDmCost(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Marked / Selling Price" : "अंकित / विक्रय मूल्य"}</label>
              <input
                type="number"
                step="any"
                min="0.01"
                value={dmPrice}
                onChange={(e) => setDmPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Discount (%)" : "डिस्काउंट (%)"}</label>
            <input
              type="number"
              step="any"
              min="0"
              max="100"
              value={dmDiscountPct}
              onChange={(e) => setDmDiscountPct(e.target.value)}
            />
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate Price & Margin" : "मूल्य और मार्जिन निकालें"}
            </button>
            <WorkspaceToolbar
              onClear={() => {
                setDmCost("500");
                setDmPrice("800");
                setDmDiscountPct("15");
                setDmResult(null);
                setDmError("");
              }}
              clearLabel={text.clearBtn}
            />
          </div>
        </form>

        {dmError && <p className="error-text">{dmError}</p>}

        {dmResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{dmResult.finalSellPrice}</strong>
              <span>
                {lang === "en"
                  ? `Final Price (Saved ${dmResult.discountAmount})`
                  : `अंतिम मूल्य (छूट ${dmResult.discountAmount})`}
              </span>
            </div>
            <div className="stat-box">
              <strong>{dmResult.profit}</strong>
              <span>{lang === "en" ? "Net Profit" : "शुद्ध लाभ"}</span>
            </div>
            <div className="stat-box">
              <strong>{dmResult.marginPct}%</strong>
              <span>
                {lang === "en"
                  ? `Profit Margin (Markup: ${dmResult.markupPct})`
                  : `प्रॉफ़िट मार्जिन (मार्कअप: ${dmResult.markupPct})`}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "tip-bill-splitter") {
    const handleCalcTip = (e) => {
      e.preventDefault();
      setTipError("");
      const bill = parseFloat(billTotal);
      const tip = parseFloat(tipPct) || 0;
      const people = parseInt(splitPeople, 10);

      if (!bill || bill <= 0 || tip < 0 || !people || people < 1) {
        setTipResult(null);
        setTipError(
          lang === "en"
            ? "Enter positive bill amount, non-negative tip %, and at least 1 person."
            : "कृपया सही बिल राशि, टिप % और कम से कम 1 व्यक्ति लिखें।"
        );
        return;
      }

      const tipAmount = (bill * tip) / 100;
      const grandTotal = bill + tipAmount;
      const perPerson = grandTotal / people;

      setTipResult({
        tipAmount: tipAmount.toFixed(2),
        grandTotal: grandTotal.toFixed(2),
        perPerson: perPerson.toFixed(2),
      });
    };

    return (
      <div>
        <form onSubmit={handleCalcTip}>
          <div className="form-group">
            <label>{lang === "en" ? "Bill Amount" : "कुल बिल राशि"}</label>
            <input
              type="number"
              step="any"
              min="0.01"
              value={billTotal}
              onChange={(e) => setBillTotal(e.target.value)}
            />
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Tip (%)" : "टिप (%)"}</label>
              <input
                type="number"
                step="any"
                min="0"
                value={tipPct}
                onChange={(e) => setTipPct(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Number of People" : "लोगों की संख्या"}</label>
              <input
                type="number"
                step="1"
                min="1"
                max="200"
                value={splitPeople}
                onChange={(e) => setSplitPeople(e.target.value)}
              />
            </div>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Split Bill" : "बिल बाँटें"}
            </button>
            <WorkspaceToolbar
              onClear={() => {
                setBillTotal("1200");
                setTipPct("10");
                setSplitPeople("4");
                setTipResult(null);
                setTipError("");
              }}
              clearLabel={text.clearBtn}
            />
          </div>
        </form>

        {tipError && <p className="error-text">{tipError}</p>}

        {tipResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{tipResult.tipAmount}</strong>
              <span>{lang === "en" ? "Tip Amount" : "टिप राशि"}</span>
            </div>
            <div className="stat-box">
              <strong>{tipResult.grandTotal}</strong>
              <span>{lang === "en" ? "Total with Tip" : "टिप सहित कुल बिल"}</span>
            </div>
            <div className="stat-box">
              <strong>{tipResult.perPerson}</strong>
              <span>{lang === "en" ? "Per Person" : "प्रति व्यक्ति हिस्सा"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "date-difference-calculator") {
    const handleCalcDateDiff = (e) => {
      e.preventDefault();
      setDateDiffError("");
      if (!startDate || !endDate) {
        setDateDiffResult(null);
        setDateDiffError(
          lang === "en"
            ? "Please select both start date and end date."
            : "कृपया शुरू और अंत की दोनों तारीखें चुनें।"
        );
        return;
      }

      const d1 = new Date(`${startDate}T00:00:00`);
      const d2 = new Date(`${endDate}T00:00:00`);
      if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) {
        setDateDiffResult(null);
        setDateDiffError(lang === "en" ? "Invalid date input." : "अमान्य तारीख दर्ज की गई है।");
        return;
      }

      const earlier = d1 <= d2 ? d1 : d2;
      const later = d1 <= d2 ? d2 : d1;
      const diffMs = later.getTime() - earlier.getTime();
      let totalDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (includeEndDay) totalDays += 1;

      const weeks = Math.floor(totalDays / 7);
      const remDays = totalDays % 7;

      let years = later.getFullYear() - earlier.getFullYear();
      let months = later.getMonth() - earlier.getMonth();
      let days = later.getDate() - earlier.getDate();

      if (days < 0) {
        const prevMonthLast = new Date(later.getFullYear(), later.getMonth(), 0).getDate();
        days += prevMonthLast;
        months -= 1;
      }
      if (months < 0) {
        months += 12;
        years -= 1;
      }

      setDateDiffResult({
        totalDays: totalDays.toLocaleString(),
        weeksBreakdown: `${weeks}w ${remDays}d`,
        ymdBreakdown: `${years}y ${months}m ${days}d`,
      });
    };

    const handleResetDateDiff = () => {
      setStartDate(new Date().toISOString().slice(0, 10));
      setEndDate("2026-12-31");
      setIncludeEndDay(false);
      setDateDiffResult(null);
      setDateDiffError("");
    };

    return (
      <div>
        <form onSubmit={handleCalcDateDiff}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Start Date" : "शुरू की तारीख"}</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "End Date" : "अंत की तारीख"}</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={includeEndDay}
                onChange={(e) => setIncludeEndDay(e.target.checked)}
              />
              <span>
                {lang === "en"
                  ? "Include end date (+1 day)"
                  : "अंतिम दिन भी शामिल करें (+1 दिन)"}
              </span>
            </label>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate Difference" : "अंतर निकालें"}
            </button>
            <WorkspaceToolbar onClear={handleResetDateDiff} clearLabel={text.clearBtn} />
          </div>
        </form>

        {dateDiffError && <p className="error-text">{dateDiffError}</p>}

        {dateDiffResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{dateDiffResult.totalDays}</strong>
              <span>{lang === "en" ? "Total Days" : "कुल दिन"}</span>
            </div>
            <div className="stat-box">
              <strong>{dateDiffResult.weeksBreakdown}</strong>
              <span>{lang === "en" ? "Weeks & Days" : "सप्ताह व दिन"}</span>
            </div>
            <div className="stat-box">
              <strong>{dateDiffResult.ymdBreakdown}</strong>
              <span>{lang === "en" ? "Years, Months & Days" : "साल, महीने व दिन"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "bmi-calorie-calculator") {
    const handleCalcBmi = (e) => {
      e.preventDefault();
      setBmiError("");
      const w = parseFloat(bmiWeightKg);
      const hCm = parseFloat(bmiHeightCm);
      const ageNum = parseFloat(bmiAge);
      const act = parseFloat(bmiActivity) || 1.2;

      if (
        !w ||
        w <= 10 ||
        w > 350 ||
        !hCm ||
        hCm < 50 ||
        hCm > 280 ||
        !ageNum ||
        ageNum < 5 ||
        ageNum > 120
      ) {
        setBmiResult(null);
        setBmiError(
          lang === "en"
            ? "Enter valid weight (10–350 kg), height (50–280 cm), and age (5–120)."
            : "कृपया सही वज़न (10–350 kg), ऊंचाई (50–280 cm) और उम्र (5–120) लिखें।"
        );
        return;
      }

      const hM = hCm / 100;
      const bmi = w / (hM * hM);

      let categoryEn = "Normal";
      let categoryHi = "सामान्य (Normal)";
      if (bmi < 18.5) {
        categoryEn = "Underweight";
        categoryHi = "कम वज़न (Underweight)";
      } else if (bmi >= 25 && bmi < 30) {
        categoryEn = "Overweight";
        categoryHi = "अधिक वज़न (Overweight)";
      } else if (bmi >= 30) {
        categoryEn = "Obese";
        categoryHi = "मोटापा श्रेणी (Obese)";
      }

      const bmr =
        bmiSex === "female"
          ? 10 * w + 6.25 * hCm - 5 * ageNum - 161
          : 10 * w + 6.25 * hCm - 5 * ageNum + 5;
      const tdee = bmr * act;

      setBmiResult({
        bmi: bmi.toFixed(1),
        category: lang === "en" ? categoryEn : categoryHi,
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
      });
    };

    const handleResetBmi = () => {
      setBmiSex("male");
      setBmiAge("22");
      setBmiWeightKg("60");
      setBmiHeightCm("170");
      setBmiActivity("1.375");
      setBmiResult(null);
      setBmiError("");
    };

    return (
      <div>
        <form onSubmit={handleCalcBmi}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Sex" : "लिंग"}</label>
              <select
                className="select-input"
                value={bmiSex}
                onChange={(e) => setBmiSex(e.target.value)}
              >
                <option value="male">{lang === "en" ? "Male" : "पुरुष"}</option>
                <option value="female">{lang === "en" ? "Female" : "महिला"}</option>
              </select>
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Age (Years)" : "उम्र (वर्ष)"}</label>
              <input
                type="number"
                min="5"
                max="120"
                value={bmiAge}
                onChange={(e) => setBmiAge(e.target.value)}
              />
            </div>
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Weight (kg)" : "वज़न (kg)"}</label>
              <input
                type="number"
                step="0.1"
                value={bmiWeightKg}
                onChange={(e) => setBmiWeightKg(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Height (cm)" : "ऊंचाई (cm)"}</label>
              <input
                type="number"
                step="0.1"
                value={bmiHeightCm}
                onChange={(e) => setBmiHeightCm(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Activity Level" : "दैनिक गतिविधि स्तर"}</label>
            <select
              className="select-input"
              value={bmiActivity}
              onChange={(e) => setBmiActivity(e.target.value)}
            >
              <option value="1.2">
                {lang === "en" ? "Sedentary (Little/no exercise)" : "कम सक्रिय (बहुत कम व्यायाम)"}
              </option>
              <option value="1.375">
                {lang === "en"
                  ? "Lightly Active (1–3 days/week)"
                  : "हल्का सक्रिय (सप्ताह में 1–3 दिन)"}
              </option>
              <option value="1.55">
                {lang === "en"
                  ? "Moderately Active (3–5 days/week)"
                  : "मध्यम सक्रिय (सप्ताह में 3–5 दिन)"}
              </option>
              <option value="1.725">
                {lang === "en"
                  ? "Very Active (6–7 days/week)"
                  : "अधिक सक्रिय (सप्ताह में 6–7 दिन)"}
              </option>
            </select>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate BMI & Calories" : "BMI और कैलोरी निकालें"}
            </button>
            <WorkspaceToolbar onClear={handleResetBmi} clearLabel={text.clearBtn} />
          </div>
        </form>

        {bmiError && <p className="error-text">{bmiError}</p>}

        {bmiResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{bmiResult.bmi}</strong>
              <span>{bmiResult.category}</span>
            </div>
            <div className="stat-box">
              <strong>{bmiResult.bmr} kcal</strong>
              <span>{lang === "en" ? "Est. BMR / Day" : "अनुमानित BMR / दिन"}</span>
            </div>
            <div className="stat-box">
              <strong>{bmiResult.tdee} kcal</strong>
              <span>{lang === "en" ? "Maintenance Calories" : "दैनिक कैलोरी अनुमान"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "gst-calculator") {
    const handleCalcGst = (e) => {
      e.preventDefault();
      setGstError("");
      const amt = parseFloat(gstAmount);
      const rate = parseFloat(gstRate);

      if (Number.isNaN(amt) || amt <= 0) {
        setGstResult(null);
        setGstError(
          lang === "en" ? "Enter a valid positive amount." : "कृपया 0 से बड़ी सही राशि लिखें।"
        );
        return;
      }

      if (Number.isNaN(rate) || rate < 0 || rate > 100) {
        setGstResult(null);
        setGstError(
          lang === "en" ? "Enter a tax rate between 0% and 100%." : "0% से 100% के बीच टैक्स दर लिखें।"
        );
        return;
      }

      let net = amt;
      let tax = 0;
      let gross = amt;

      if (gstMode === "exclusive") {
        net = amt;
        tax = (amt * rate) / 100;
        gross = net + tax;
      } else {
        gross = amt;
        net = amt / (1 + rate / 100);
        tax = gross - net;
      }

      const halfTax = tax / 2;
      setGstResult({
        net: net.toFixed(2),
        tax: tax.toFixed(2),
        halfTax: halfTax.toFixed(2),
        gross: gross.toFixed(2),
      });
    };

    const handleResetGst = () => {
      setGstAmount("10000");
      setGstRate("18");
      setGstMode("exclusive");
      setGstResult(null);
      setGstError("");
    };

    return (
      <div>
        <form onSubmit={handleCalcGst}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Amount" : "राशि"}</label>
              <input
                type="number"
                step="any"
                value={gstAmount}
                onChange={(e) => setGstAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "GST / Tax Rate (%)" : "GST / टैक्स दर (%)"}</label>
              <input
                type="number"
                step="any"
                value={gstRate}
                onChange={(e) => setGstRate(e.target.value)}
              />
            </div>
          </div>

          <div className="action-row" style={{ marginBottom: "12px" }}>
            <button type="button" className="lang-btn" onClick={() => setGstRate("5")}>
              5%
            </button>
            <button type="button" className="lang-btn" onClick={() => setGstRate("12")}>
              12%
            </button>
            <button type="button" className="lang-btn" onClick={() => setGstRate("18")}>
              18%
            </button>
            <button type="button" className="lang-btn" onClick={() => setGstRate("28")}>
              28%
            </button>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Calculation Mode" : "गणना प्रकार"}</label>
            <select
              className="select-input"
              value={gstMode}
              onChange={(e) => setGstMode(e.target.value)}
            >
              <option value="exclusive">
                {lang === "en"
                  ? "GST Exclusive (Add tax to base amount)"
                  : "GST एक्सक्लूसिव (मूल राशि में टैक्स जोड़ें)"}
              </option>
              <option value="inclusive">
                {lang === "en"
                  ? "GST Inclusive (Extract tax from total amount)"
                  : "GST इन्क्लूसिव (कुल राशि में से टैक्स निकालें)"}
              </option>
            </select>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate GST" : "GST निकालें"}
            </button>
            <WorkspaceToolbar onClear={handleResetGst} clearLabel={text.clearBtn} />
          </div>
        </form>

        {gstError && <p className="error-text">{gstError}</p>}

        {gstResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{gstResult.net}</strong>
              <span>{lang === "en" ? "Net Amount" : "मूल राशि"}</span>
            </div>
            <div className="stat-box">
              <strong>{gstResult.tax}</strong>
              <span>
                {lang === "en"
                  ? `Total GST (CGST+SGST: ${gstResult.halfTax} each)`
                  : `कुल GST (CGST/SGST: ${gstResult.halfTax} प्रत्येक)`}
              </span>
            </div>
            <div className="stat-box">
              <strong>{gstResult.gross}</strong>
              <span>{lang === "en" ? "Gross Total" : "कुल राशि"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "sip-calculator") {
    const handleCalcSip = (e) => {
      e.preventDefault();
      setSipError("");
      const monthly = parseFloat(sipMonthly);
      const rate = parseFloat(sipReturnRate);
      const years = parseFloat(sipYears);

      if (!monthly || monthly <= 0 || Number.isNaN(rate) || rate < 0 || !years || years <= 0) {
        setSipResult(null);
        setSipError(
          lang === "en"
            ? "Enter positive monthly investment, valid return %, and tenure in years."
            : "कृपया मासिक निवेश, सही रिटर्न % और वर्षों में अवधि लिखें।"
        );
        return;
      }

      const months = Math.round(years * 12);
      const invested = monthly * months;
      const r = rate / 100 / 12;

      let maturity = invested;
      if (r > 0) {
        maturity = monthly * (((1 + r) ** months - 1) / r) * (1 + r);
      }
      const estReturns = Math.max(0, maturity - invested);

      setSipResult({
        invested: invested.toFixed(0),
        estReturns: estReturns.toFixed(0),
        maturity: maturity.toFixed(0),
      });
    };

    const handleResetSip = () => {
      setSipMonthly("5000");
      setSipReturnRate("12");
      setSipYears("10");
      setSipResult(null);
      setSipError("");
    };

    return (
      <div>
        <form onSubmit={handleCalcSip}>
          <div className="form-group">
            <label>{lang === "en" ? "Monthly Investment" : "मासिक निवेश"}</label>
            <input
              type="number"
              min="1"
              step="any"
              value={sipMonthly}
              onChange={(e) => setSipMonthly(e.target.value)}
            />
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>
                {lang === "en" ? "Expected Annual Return (%)" : "अनुमानित वार्षिक रिटर्न (%)"}
              </label>
              <input
                type="number"
                min="0"
                max="60"
                step="any"
                value={sipReturnRate}
                onChange={(e) => setSipReturnRate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Time Period (Years)" : "अवधि (वर्ष)"}</label>
              <input
                type="number"
                min="1"
                max="50"
                step="1"
                value={sipYears}
                onChange={(e) => setSipYears(e.target.value)}
              />
            </div>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate SIP" : "SIP निकालें"}
            </button>
            <WorkspaceToolbar onClear={handleResetSip} clearLabel={text.clearBtn} />
          </div>
        </form>

        {sipError && <p className="error-text">{sipError}</p>}

        {sipResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{sipResult.invested}</strong>
              <span>{lang === "en" ? "Total Invested" : "कुल निवेश"}</span>
            </div>
            <div className="stat-box">
              <strong>{sipResult.estReturns}</strong>
              <span>{lang === "en" ? "Est. Returns" : "अनुमानित लाभ"}</span>
            </div>
            <div className="stat-box">
              <strong>{sipResult.maturity}</strong>
              <span>{lang === "en" ? "Total Value" : "कुल अनुमानित राशि"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "age-calculator") {
    const handleCalcAge = (e) => {
      e.preventDefault();
      setAgeError("");
      if (!dob || !targetDate) {
        setAgeResult(null);
        setAgeError(
          lang === "en"
            ? "Please select both Date of Birth and Target Date."
            : "कृपया जन्मतिथि और गणना की तारीख दोनों चुनें।"
        );
        return;
      }

      const birth = new Date(`${dob}T00:00:00`);
      const end = new Date(`${targetDate}T00:00:00`);
      if (Number.isNaN(birth.getTime()) || Number.isNaN(end.getTime())) {
        setAgeResult(null);
        setAgeError(lang === "en" ? "Invalid date selected." : "अमान्य तारीख चुनी गई है।");
        return;
      }

      if (birth > end) {
        setAgeResult(null);
        setAgeError(
          lang === "en"
            ? "Date of birth cannot be after the target date."
            : "जन्मतिथि, गणना की तारीख से आगे नहीं हो सकती।"
        );
        return;
      }

      let years = end.getFullYear() - birth.getFullYear();
      let months = end.getMonth() - birth.getMonth();
      let days = end.getDate() - birth.getDate();

      if (days < 0) {
        const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
        days += prevMonthLastDay;
        months -= 1;
      }

      if (months < 0) {
        months += 12;
        years -= 1;
      }

      const totalDays = Math.floor((end.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
      let nextBday = new Date(end.getFullYear(), birth.getMonth(), birth.getDate());
      if (nextBday < end) {
        nextBday = new Date(end.getFullYear() + 1, birth.getMonth(), birth.getDate());
      }
      const daysToBirthday = Math.ceil(
        (nextBday.getTime() - end.getTime()) / (1000 * 60 * 60 * 24)
      );

      setAgeResult({
        years,
        months,
        days,
        totalDays: totalDays.toLocaleString(),
        daysToBirthday,
      });
    };

    const handleResetAge = () => {
      setDob("2002-01-01");
      setTargetDate(new Date().toISOString().slice(0, 10));
      setAgeResult(null);
      setAgeError("");
    };

    return (
      <div>
        <form onSubmit={handleCalcAge}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Date of Birth" : "जन्मतिथि"}</label>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Calculate Age On" : "किस तारीख तक उम्र देखें"}</label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
          </div>
          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate Age" : "उम्र निकालें"}
            </button>
            <WorkspaceToolbar onClear={handleResetAge} clearLabel={text.clearBtn} />
          </div>
        </form>
        {ageError && <p className="error-text">{ageError}</p>}
        {ageResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>
                {ageResult.years}y {ageResult.months}m {ageResult.days}d
              </strong>
              <span>{lang === "en" ? "Exact Age" : "सटीक उम्र"}</span>
            </div>
            <div className="stat-box">
              <strong>{ageResult.totalDays}</strong>
              <span>{lang === "en" ? "Total Days Lived" : "कुल बीते दिन"}</span>
            </div>
            <div className="stat-box">
              <strong>{ageResult.daysToBirthday}</strong>
              <span>{lang === "en" ? "Days to Next Birthday" : "अगले जन्मदिन तक दिन"}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "percentage-calculator") {
    const handleCalcPct = (e) => {
      e.preventDefault();
      setPctError("");
      const p = parseFloat(pctValue);
      const a = parseFloat(baseValue);
      const b = parseFloat(compareValue);

      if (Number.isNaN(p) || Number.isNaN(a) || Number.isNaN(b)) {
        setPctResult(null);
        setPctError(
          lang === "en"
            ? "Please enter valid numbers in all fields."
            : "कृपया सभी फ़ील्ड में सही संख्या लिखें।"
        );
        return;
      }

      const ofResult = (p / 100) * a;
      const changePct = a !== 0 ? (((b - a) / Math.abs(a)) * 100).toFixed(2) : "N/A";
      setPctResult({
        ofResult: ofResult.toFixed(2),
        changePct,
      });
    };

    const handleResetPct = () => {
      setPctValue("18");
      setBaseValue("2500");
      setCompareValue("3000");
      setPctResult(null);
      setPctError("");
    };

    return (
      <div>
        <form onSubmit={handleCalcPct}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Percentage (%)" : "प्रतिशत (%)"}</label>
              <input
                type="number"
                step="any"
                value={pctValue}
                onChange={(e) => setPctValue(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Base Value (A)" : "मूल मान (A)"}</label>
              <input
                type="number"
                step="any"
                value={baseValue}
                onChange={(e) => setBaseValue(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label>
              {lang === "en" ? "New Value for % Change (B)" : "% बदलाव के लिए नया मान (B)"}
            </label>
            <input
              type="number"
              step="any"
              value={compareValue}
              onChange={(e) => setCompareValue(e.target.value)}
            />
          </div>
          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Calculate" : "हिसाब निकालें"}
            </button>
            <WorkspaceToolbar onClear={handleResetPct} clearLabel={text.clearBtn} />
          </div>
        </form>
        {pctError && <p className="error-text">{pctError}</p>}
        {pctResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{pctResult.ofResult}</strong>
              <span>
                {lang === "en" ? `${pctValue}% of ${baseValue}` : `${baseValue} का ${pctValue}%`}
              </span>
            </div>
            <div className="stat-box">
              <strong>{pctResult.changePct === "N/A" ? "N/A" : `${pctResult.changePct}%`}</strong>
              <span>
                {lang === "en"
                  ? `Change (${baseValue} → ${compareValue})`
                  : `बदलाव (${baseValue} → ${compareValue})`}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  const handleCalculateEmi = (e) => {
    e.preventDefault();
    const p = parseFloat(loanAmount);
    const annual = parseFloat(annualRate);
    const n = parseInt(tenureMonths, 10);

    if (!p || p <= 0 || Number.isNaN(annual) || annual < 0 || !n || n <= 0) {
      setEmiResult(null);
      setEmiError(
        lang === "en"
          ? "Enter valid positive loan amount, interest rate, and months."
          : "कृपया सही लोन राशि, ब्याज दर और महीनों की संख्या लिखें।"
      );
      return;
    }

    const r = annual / 12 / 100;
    let emi = 0;
    if (r === 0) {
      emi = p / n;
    } else {
      const factor = Math.pow(1 + r, n);
      emi = (p * r * factor) / (factor - 1);
    }

    const totalPayable = emi * n;
    const totalInterest = totalPayable - p;

    setEmiError("");
    setEmiResult({
      emi: emi.toFixed(2),
      totalInterest: totalInterest.toFixed(2),
      totalPayable: totalPayable.toFixed(2),
    });
  };

  const handleResetEmi = () => {
    setLoanAmount("500000");
    setAnnualRate("8.5");
    setTenureMonths("60");
    setEmiResult(null);
    setEmiError("");
  };

  return (
    <div>
      <form onSubmit={handleCalculateEmi}>
        <div className="form-group">
          <label>{lang === "en" ? "Loan Amount" : "लोन राशि"}</label>
          <input
            type="number"
            min="1"
            step="any"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
          />
        </div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Annual Interest Rate (%)" : "वार्षिक ब्याज दर (%)"}</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={annualRate}
              onChange={(e) => setAnnualRate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Tenure (Months)" : "अवधि (महीने)"}</label>
            <input
              type="number"
              min="1"
              max="480"
              value={tenureMonths}
              onChange={(e) => setTenureMonths(e.target.value)}
            />
          </div>
        </div>
        <div className="action-row">
          <button type="submit" className="submit-btn">
            {lang === "en" ? "Calculate EMI" : "EMI निकालें"}
          </button>
          <WorkspaceToolbar onClear={handleResetEmi} clearLabel={text.clearBtn} />
        </div>
      </form>
      {emiError && <p className="error-text">{emiError}</p>}
      {emiResult && (
        <div className="stats-grid" style={{ marginTop: "16px" }}>
          <div className="stat-box">
            <strong>{emiResult.emi}</strong>
            <span>{lang === "en" ? "Monthly EMI" : "मासिक EMI"}</span>
          </div>
          <div className="stat-box">
            <strong>{emiResult.totalInterest}</strong>
            <span>{lang === "en" ? "Total Interest" : "कुल ब्याज"}</span>
          </div>
          <div className="stat-box">
            <strong>{emiResult.totalPayable}</strong>
            <span>{lang === "en" ? "Total Payable" : "कुल भुगतान"}</span>
          </div>
        </div>
      )}
    </div>
  );
}