// Mobile Navigation
const navbar = document.querySelector('.navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > lastScroll && currentScroll > 100) {
        navbar.style.transform = 'translateY(-100%)';
    } else {
        navbar.style.transform = 'translateY(0)';
    }
    lastScroll = currentScroll;
});

// Smooth Scrolling with offset
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Animate on Scroll
const animateOnScroll = () => {
    const elements = document.querySelectorAll('.stat-card, .info-card, .tool-card');
    
    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementBottom = element.getBoundingClientRect().bottom;
        
        if (elementTop < window.innerHeight && elementBottom > 0) {
            element.classList.add('animate');
        }
    });
};

window.addEventListener('scroll', animateOnScroll);
window.addEventListener('load', animateOnScroll);

// Water Savings Calculator with Enhanced UI
const savingsCalculator = document.getElementById('savings-calculator');
const calculatorResults = document.getElementById('calculator-results');

// Update water cost rate to Rupees (approximately ₹37 per cubic meter)
const waterUsageData = {
    wheat: { traditional: 4500, drip: 2250 },
    rice: { traditional: 12000, drip: 7200 },
    cotton: { traditional: 7500, drip: 3750 },
    sugarcane: { traditional: 15000, drip: 9000 },
    maize: { traditional: 5500, drip: 2750 },
    pulses: { traditional: 3500, drip: 1750 },
    oilseeds: { traditional: 4000, drip: 2000 },
    vegetables: { traditional: 6000, drip: 3000 },
    fruits: { traditional: 8000, drip: 4000 },
    spices: { traditional: 4000, drip: 2000 }
};

// Initialize Gemini Service
const geminiService = new GeminiService();

// Update Water Savings Calculator with Gemini Integration
savingsCalculator.addEventListener('submit', async (e) => {
    e.preventDefault();
    const farmSize = parseFloat(document.getElementById('farm-size').value);
    const cropType = document.getElementById('crop-type').value;

    if (isNaN(farmSize) || farmSize <= 0) {
        alert('Please enter a valid farm size');
        return;
    }

    // Show loading state
    calculatorResults.innerHTML = '<div class="loading">Analyzing data...</div>';
    calculatorResults.classList.remove('hidden');

    try {
        // Get AI-powered analysis
        const aiAnalysis = await geminiService.getWaterUsageAnalysis(cropType, farmSize);
        
        if (!aiAnalysis) {
            throw new Error('Failed to get AI analysis');
        }

        // Calculate traditional values as fallback
        const traditionalUsage = waterUsageData[cropType].traditional * farmSize;
        const dripUsage = waterUsageData[cropType].drip * farmSize;
        const waterSaved = traditionalUsage - dripUsage;
        // Update cost calculation to Rupees (₹37 per cubic meter)
        const costSaved = waterSaved * 37;
        const savingsPercentage = ((waterSaved / traditionalUsage) * 100).toFixed(1);

        // Use AI data if available, otherwise fall back to traditional calculations
        const resultHTML = `
            <div class="results-container">
                <h4>Smart Water Analysis</h4>
                <div class="result-item">
                    <span>Traditional Irrigation:</span>
                    <span class="value">${aiAnalysis.traditionalUsage || traditionalUsage.toLocaleString()} m³/year</span>
                </div>
                <div class="result-item">
                    <span>Optimized Irrigation:</span>
                    <span class="value">${aiAnalysis.optimizedUsage || dripUsage.toLocaleString()} m³/year</span>
                </div>
                <div class="result-item highlight">
                    <span>Potential Water Savings:</span>
                    <span class="value">${aiAnalysis.waterSaved || waterSaved.toLocaleString()} m³/year (${aiAnalysis.savingsPercentage || savingsPercentage}%)</span>
                </div>
                <div class="result-item highlight">
                    <span>Estimated Cost Savings:</span>
                    <span class="value">₹${(aiAnalysis.costSavings || costSaved).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}/year</span>
                </div>
                ${aiAnalysis.recommendations ? `
                <div class="ai-recommendations">
                    <h5>AI Recommendations</h5>
                    <ul>
                        ${aiAnalysis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
                ` : ''}
            </div>
        `;

        calculatorResults.innerHTML = resultHTML;
    } catch (error) {
        console.error('Error calculating water savings:', error);
        // Fall back to traditional calculation if AI fails
        const traditionalUsage = waterUsageData[cropType].traditional * farmSize;
        const dripUsage = waterUsageData[cropType].drip * farmSize;
        const waterSaved = traditionalUsage - dripUsage;
        // Update cost calculation to Rupees
        const costSaved = waterSaved * 37;
        const savingsPercentage = ((waterSaved / traditionalUsage) * 100).toFixed(1);

        const resultHTML = `
            <div class="results-container">
                <h4>Estimated Water Savings</h4>
                <div class="result-item">
                    <span>Traditional Irrigation:</span>
                    <span class="value">${traditionalUsage.toLocaleString()} m³/year</span>
                </div>
                <div class="result-item">
                    <span>Drip Irrigation:</span>
                    <span class="value">${dripUsage.toLocaleString()} m³/year</span>
                </div>
                <div class="result-item highlight">
                    <span>Water Saved:</span>
                    <span class="value">${waterSaved.toLocaleString()} m³/year (${savingsPercentage}%)</span>
                </div>
                <div class="result-item highlight">
                    <span>Estimated Cost Savings:</span>
                    <span class="value">₹${costSaved.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}/year</span>
                </div>
            </div>
        `;

        calculatorResults.innerHTML = resultHTML;
    }

    calculatorResults.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// Initialize Animations
document.addEventListener('DOMContentLoaded', () => {
    // Animate stats on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    });

    document.querySelectorAll('.stat-card').forEach(card => {
        observer.observe(card);
    });
}); 