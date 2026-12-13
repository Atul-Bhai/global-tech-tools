import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

function formatNum(val, decimals = 2) {
  if (!Number.isFinite(val)) return "0";
  return Number(val).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export default function CalculatorToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const toolId = String(tool?.id || "").toLowerCase();

  const initialCalcType = useMemo(() => {
    if (toolId.includes("gst")) return "gst";
    if (toolId.includes("percent") || toolId.includes("discount")) return "percent";
    if (toolId.includes("bmi") || toolId.includes("health")) return "bmi";
    if (toolId.includes("interest") || toolId.includes("sip") || toolId.includes("roi")) return "interest";
    return "emi";
  }, [toolId]);

  const [calcType, setCalcType] = useState(initialCalcType);

  // EMI state
  const [principal, setPrincipal] = useState("100000");
  const [annualRate, setAnnualRate] = useState("10");
  const [tenureMonths, setTenureMonths] = useState("12");

  // GST state
  const [gstAmount, setGstAmount] = useState("1000");
  const [gstRate, setGstRate] = useState("18");
  const [gstMode, setGstMode] = useState("exclusive");

  // Percentage state
  const [partVal, setPartVal] = useState("25");
  const [wholeVal, setWholeVal] = useState("200");

  // Interest state
  const [intPrincipal, setIntPrincipal] = useState("50000");
  const [intRate, setIntRate] = useState("8");
  const [intYears, setIntYears] = useState("3");

  // BMI state (metric default)
  const [weightKg, setWeightKg] = useState("65");
  const [heightCm, setHeightCm] = useState("170");

  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const result = useMemo(() => {
    if (calcType === "gst") {
      const amt = Number(gstAmount);
      const rate = Number(gstRate);
      if (!(amt > 0) || rate < 0) return null;
      if (gstMode === "inclusive") {
        const base = amt / (1 + rate / 100);
        const tax = amt - base;
        return {
          summary: `Base: ₹${formatNum(base)} | GST: ₹${formatNum(tax)} | Total: ₹${formatNum(amt)}`,
          cards: [
            { label: isHi ? "मूल राशि" : "Base Amount", value: `₹${formatNum(base)}` },
            { label: isHi ? "GST राशि" : "GST Amount", value: `₹${formatNum(tax)}` },
            { label: isHi ? "कुल राशि" : "Total Amount", value: `₹${formatNum(amt)}` },
          ],
        };
      }
      const tax = (amt * rate) / 100;
      const total = amt + tax;
      return {
        summary: `Net: ₹${formatNum(amt)} | GST (${rate}%): ₹${formatNum(tax)} | Gross: ₹${formatNum(total)}`,
        cards: [
          { label: isHi ? "मूल राशि" : "Base Amount", value: `₹${formatNum(amt)}` },
          { label: isHi ? "GST राशि" : "GST Amount", value: `₹${formatNum(tax)}` },
          { label: isHi ? "कुल राशि" : "Total Payable", value: `₹${formatNum(total)}` },
        ],
      };
    }

    if (calcType === "percent") {
      const p = Number(partVal);
      const w = Number(wholeVal);
      if (!Number.isFinite(p) || !Number.isFinite(w) || w === 0) return null;
      const pct = (p / w) * 100;
      return {
        summary: `${formatNum(p)} of ${formatNum(w)} = ${formatNum(pct)}%`,
        cards: [
          { label: isHi ? "प्रतिशत" : "Percentage", value: `${formatNum(pct)}%` },
          { label: isHi ? "अनुपात" : "Ratio", value: formatNum(p / w, 4) },
        ],
      };
    }

    if (calcType === "interest") {
      const p = Number(intPrincipal);
      const r = Number(intRate);
      const y = Number(intYears);
      if (!(p > 0) || r < 0 || !(y > 0)) return null;
      const si = (p * r * y) / 100;
      const ciTotal = p * Math.pow(1 + r / 100, y);
      const ci = ciTotal - p;
      return {
        summary: `Simple Interest: ₹${formatNum(si)} | Compound Interest: ₹${formatNum(ci)} | CI Total: ₹${formatNum(ciTotal)}`,
        cards: [
          { label: isHi ? "साधारण ब्याज" : "Simple Interest", value: `₹${formatNum(si)}` },
          { label: isHi ? "चक्रवृद्धि ब्याज" : "Compound Interest", value: `₹${formatNum(ci)}` },
          { label: isHi ? "कुल राशि (CI)" : "Total (CI)", value: `₹${formatNum(ciTotal)}` },
        ],
      };
    }

    if (calcType === "bmi") {
      const w = Number(weightKg);
      const hCm = Number(heightCm);
      if (!(w > 0) || !(hCm > 0)) return null;
      const hM = hCm / 100;
      const bmi = w / (hM * hM);
      let category = isHi ? "सामान्य" : "Normal";
      if (bmi < 18.5) category = isHi ? "कम वज़न" : "Underweight";
      else if (bmi >= 25 && bmi < 30) category = isHi ? "अधिक वज़न" : "Overweight";
      else if (bmi >= 30) category = isHi ? "मोटापा" : "Obese";
      return {
        summary: `BMI: ${formatNum(bmi, 1)} (${category})`,
        cards: [
          { label: "BMI", value: formatNum(bmi, 1) },
          { label: isHi ? "श्रेणी" : "Category", value: category },
        ],
      };
    }

    // Default EMI
    const p = Number(principal);
    const rAnnual = Number(annualRate);
    const n = Number(tenureMonths);
    if (!(p > 0) || rAnnual < 0 || !(n > 0)) return null;
    const rMonthly = rAnnual / 12 / 100;
    const emi =
      rMonthly === 0
        ? p / n
        : (p * rMonthly * Math.pow(1 + rMonthly, n)) / (Math.pow(1 + rMonthly, n) - 1);
    const totalPayable = emi * n;
    const totalInterest = totalPayable - p;

    return {
      summary: `Monthly EMI: ₹${formatNum(emi)} | Total Interest: ₹${formatNum(totalInterest)} | Total Payable: ₹${formatNum(totalPayable)}`,
      cards: [
        { label: isHi ? "मासिक EMI" : "Monthly EMI", value: `₹${formatNum(emi)}` },
        { label: isHi ? "कुल ब्याज" : "Total Interest", value: `₹${formatNum(totalInterest)}` },
        { label: isHi ? "कुल भुगतान" : "Total Payable", value: `₹${formatNum(totalPayable)}` },
      ],
    };
  }, [
    calcType,
    principal,
    annualRate,
    tenureMonths,
    gstAmount,
    gstRate,
    gstMode,
    partVal,
    wholeVal,
    intPrincipal,
    intRate,
    intYears,
    weightKg,
    heightCm,
    isHi,
  ]);

  const handleCalculate = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    if (!result) {
      setErrorMsg(
        isHi
          ? "कृपया सभी मान सही और धनात्मक संख्या में दर्ज करें।"
          : "Please enter valid positive numbers."
      );
      return;
    }
    setStatusMsg(isHi ? "गणना पूरी हुई।" : "Calculation updated.");
  };

  const handleReset = () => {
    setErrorMsg("");
    setStatusMsg("");
    setPrincipal("100000");
    setAnnualRate("10");
    setTenureMonths("12");
    setGstAmount("1000");
    setGstRate("18");
    setGstMode("exclusive");
    setPartVal("25");
    setWholeVal("200");
    setIntPrincipal("50000");
    setIntRate("8");
    setIntYears("3");
    setWeightKg("65");
    setHeightCm("170");
  };

  return (
    <div>
      <div className="action-row" style={{ marginBottom: "16px" }}>
        {[
          { id: "emi", label: isHi ? "EMI कैलकुलेटर" : "EMI Calculator" },
          { id: "gst", label: isHi ? "GST कैलकुलेटर" : "GST Calculator" },
          { id: "percent", label: isHi ? "प्रतिशत" : "Percentage" },
          { id: "interest", label: isHi ? "ब्याज (SI/CI)" : "Interest (SI/CI)" },
          { id: "bmi", label: "BMI" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={calcType === tab.id ? "submit-btn" : "clear-btn"}
            onClick={() => {
              setCalcType(tab.id);
              setErrorMsg("");
              setStatusMsg("");
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleCalculate}>
        {calcType === "emi" && (
          <div className="two-col-inputs">
            <div className="form-group">
              <label htmlFor="calc-p">{isHi ? "लोन राशि (₹)" : "Loan Amount (₹)"}</label>
              <input id="calc-p" type="number" step="any" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="calc-r">{isHi ? "वार्षिक ब्याज दर (%)" : "Annual Interest (%)"}</label>
              <input id="calc-r" type="number" step="any" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="calc-n">{isHi ? "अवधि (महीने)" : "Tenure (Months)"}</label>
              <input id="calc-n" type="number" step="1" value={tenureMonths} onChange={(e) => setTenureMonths(e.target.value)} />
            </div>
          </div>
        )}

        {calcType === "gst" && (
          <div className="two-col-inputs">
            <div className="form-group">
              <label htmlFor="calc-gst-amt">{isHi ? "राशि (₹)" : "Amount (₹)"}</label>
              <input id="calc-gst-amt" type="number" step="any" value={gstAmount} onChange={(e) => setGstAmount(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="calc-gst-rate">{isHi ? "GST दर (%)" : "GST Rate (%)"}</label>
              <input id="calc-gst-rate" type="number" step="any" value={gstRate} onChange={(e) => setGstRate(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="calc-gst-mode">{isHi ? "प्रकार" : "Tax Mode"}</label>
              <select id="calc-gst-mode" className="select-input" value={gstMode} onChange={(e) => setGstMode(e.target.value)}>
                <option value="exclusive">{isHi ? "एक्सक्लूसिव (+ GST)" : "Exclusive (+ GST)"}</option>
                <option value="inclusive">{isHi ? "इन्क्लूसिव (GST शामिल)" : "Inclusive (GST Included)"}</option>
              </select>
            </div>
          </div>
        )}

        {calcType === "percent" && (
          <div className="two-col-inputs">
            <div className="form-group">
              <label htmlFor="calc-part">{isHi ? "भाग (Part)" : "Part Value"}</label>
              <input id="calc-part" type="number" step="any" value={partVal} onChange={(e) => setPartVal(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="calc-whole">{isHi ? "कुल मान (Whole)" : "Total / Whole Value"}</label>
              <input id="calc-whole" type="number" step="any" value={wholeVal} onChange={(e) => setWholeVal(e.target.value)} />
            </div>
          </div>
        )}

        {calcType === "interest" && (
          <div className="two-col-inputs">
            <div className="form-group">
              <label htmlFor="calc-ip">{isHi ? "मूलधन (₹)" : "Principal (₹)"}</label>
              <input id="calc-ip" type="number" step="any" value={intPrincipal} onChange={(e) => setIntPrincipal(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="calc-ir">{isHi ? "वार्षिक दर (%)" : "Annual Rate (%)"}</label>
              <input id="calc-ir" type="number" step="any" value={intRate} onChange={(e) => setIntRate(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="calc-iy">{isHi ? "समय (वर्ष)" : "Time (Years)"}</label>
              <input id="calc-iy" type="number" step="any" value={intYears} onChange={(e) => setIntYears(e.target.value)} />
            </div>
          </div>
        )}

        {calcType === "bmi" && (
          <div className="two-col-inputs">
            <div className="form-group">
              <label htmlFor="calc-w">{isHi ? "वज़न (kg)" : "Weight (kg)"}</label>
              <input id="calc-w" type="number" step="any" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="calc-h">{isHi ? "ऊंचाई (cm)" : "Height (cm)"}</label>
              <input id="calc-h" type="number" step="any" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
            </div>
          </div>
        )}

        <button type="submit" className="submit-btn">
          <Calculator size={15} />
          <span>{isHi ? "गणना करें" : "Calculate"}</span>
        </button>
      </form>

      {result && (
        <div className="stats-grid">
          {result.cards.map((card) => (
            <div key={card.label} className="stat-box">
              <strong>{card.value}</strong>
              <span>{card.label}</span>
            </div>
          ))}
        </div>
      )}

      <WorkspaceToolbar
        lang={lang}
        copyTextValue={result?.summary || ""}
        downloadName={`${tool?.id || "calculation"}.txt`}
        onReset={handleReset}
      />

      {errorMsg && (
        <div className="error-text" role="alert">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div className="form-status" role="status">
          {statusMsg}
        </div>
      )}
    </div>
  );
}