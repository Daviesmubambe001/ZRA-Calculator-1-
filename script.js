document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const basicPayInput = document.getElementById('basicPay');
    const allowancesInput = document.getElementById('allowances');
    const statutoryInput = document.getElementById('statutoryContribution');
    const clearBtn = document.getElementById('clearBtn');

    // Display Elements
    const grossPayDisplay = document.getElementById('grossPay');
    const napsaDisplay = document.getElementById('napsa');
    const nhimaDisplay = document.getElementById('nhima');
    const totalContributionsDisplay = document.getElementById('totalContributions');
    const totalTaxDisplay = document.getElementById('totalTax');
    const totalDeductionsDisplay = document.getElementById('totalDeductions');
    const netSalaryDisplay = document.getElementById('netSalary');

    // Table Elements
    const bandCells = [
        { inc: document.getElementById('band1-income'), tax: document.getElementById('band1-tax') },
        { inc: document.getElementById('band2-income'), tax: document.getElementById('band2-tax') },
        { inc: document.getElementById('band3-income'), tax: document.getElementById('band3-tax') },
        { inc: document.getElementById('band4-income'), tax: document.getElementById('band4-tax') }
    ];

    // Constants for 2026 Calculation (Zambia)
    // NAPSA: 5% of Gross, Capped at ceiling (Year 2026 Ceiling approx K37,236 -> Max Contribution K1,861.80)
    const NAPSA_RATE = 0.05;
    const NAPSA_CEILING = 37236.00; 
    const NAPSA_MAX_DEDUCTION = 1861.80;

    // NHIMA: 1% of Basic Pay
    const NHIMA_RATE = 0.01;

    // Tax Bands 2026
    // 0 - 5100: 0%
    // 5100 - 7100: 20%
    // 7100 - 9200: 30%
    // > 9200: 37%
    const TAX_BANDS = [
        { limit: 5100, rate: 0 },
        { limit: 7100, rate: 0.20 },
        { limit: 9200, rate: 0.30 },
        { limit: Infinity, rate: 0.37 }
    ];

    // Format Currency
    function formatCurrency(amount) {
        return 'K ' + amount.toLocaleString('en-ZM', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function calculate() {
        // Get Inputs
        let basic = parseFloat(basicPayInput.value) || 0;
        let allowances = parseFloat(allowancesInput.value) || 0;
        let otherStatutory = parseFloat(statutoryInput.value) || 0;

        // 1. Calculate Gross
        let gross = basic + allowances;

        // 2. Calculate NAPSA (5% of Gross, Capped)
        let napsa = gross * NAPSA_RATE;
        if (napsa > NAPSA_MAX_DEDUCTION) {
            napsa = NAPSA_MAX_DEDUCTION;
        }

        // 3. Calculate NHIMA (1% of Basic)
        let nhima = basic * NHIMA_RATE;

        // 4. Calculate PAYE
        // Note: In Zambia, Tax is calculated on Gross (Chargeable Income). 
        // NAPSA is a tax credit or deductible depending on specific year rules, 
        // but often the calculator shows Tax on Gross, then Net is derived.
        // The table shows "Chargeable Income" which implies Gross is used.
        
        let tax = 0;
        let remainingIncome = gross;
        let previousLimit = 0;
        
        // Reset table values
        let bandIncomes = [0, 0, 0, 0];
        let bandTaxes = [0, 0, 0, 0];

        // Band 1: 0 - 5100
        let band1Width = TAX_BANDS[0].limit;
        if (gross > 0) {
            let taxableInBand = Math.min(gross, band1Width);
            bandIncomes[0] = taxableInBand;
            bandTaxes[0] = 0; // 0% rate
        }

        // Band 2: 5100 - 7100
        if (gross > TAX_BANDS[0].limit) {
            let band2Width = TAX_BANDS[1].limit - TAX_BANDS[0].limit;
            let taxableInBand = Math.min(gross - TAX_BANDS[0].limit, band2Width);
            bandIncomes[1] = taxableInBand;
            bandTaxes[1] = taxableInBand * TAX_BANDS[1].rate;
            tax += bandTaxes[1];
        }

        // Band 3: 7100 - 9200
        if (gross > TAX_BANDS[1].limit) {
            let band3Width = TAX_BANDS[2].limit - TAX_BANDS[1].limit;
            let taxableInBand = Math.min(gross - TAX_BANDS[1].limit, band3Width);
            bandIncomes[2] = taxableInBand;
            bandTaxes[2] = taxableInBand * TAX_BANDS[2].rate;
            tax += bandTaxes[2];
        }

        // Band 4: > 9200
        if (gross > TAX_BANDS[2].limit) {
            let taxableInBand = gross - TAX_BANDS[2].limit;
            bandIncomes[3] = taxableInBand;
            bandTaxes[3] = taxableInBand * TAX_BANDS[3].rate;
            tax += bandTaxes[3];
        }

        // 5. Totals
        let totalContributions = napsa + nhima + otherStatutory;
        let totalDeductions = totalContributions + tax;
        let netSalary = gross - totalDeductions;

        // 6. Update UI
        grossPayDisplay.textContent = formatCurrency(gross);
        napsaDisplay.textContent = formatCurrency(napsa);
        nhimaDisplay.textContent = formatCurrency(nhima);
        totalContributionsDisplay.textContent = formatCurrency(totalContributions);
        totalTaxDisplay.textContent = formatCurrency(tax);
        totalDeductionsDisplay.textContent = formatCurrency(totalDeductions);
        netSalaryDisplay.textContent = formatCurrency(netSalary);

        // Update Table
        for(let i=0; i<4; i++) {
            bandCells[i].inc.textContent = bandIncomes[i].toLocaleString('en-ZM', { minimumFractionDigits: 2 });
            bandCells[i].tax.textContent = bandTaxes[i].toLocaleString('en-ZM', { minimumFractionDigits: 2 });
        }
    }

    // Event Listeners
    basicPayInput.addEventListener('input', calculate);
    allowancesInput.addEventListener('input', calculate);
    statutoryInput.addEventListener('input', calculate);

    clearBtn.addEventListener('click', function() {
        basicPayInput.value = '';
        allowancesInput.value = '';
        statutoryInput.value = '';
        calculate();
    });

    // Initial run
    calculate();
});