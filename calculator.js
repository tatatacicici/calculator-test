/**
 * This class to organize the input data for panel calculation
 * To Render the input data, you can use the following code:
 *
 * const panelProperties = new PanelProperties();
 */

document.addEventListener('DOMContentLoaded', function () {
    const calculatorForm = document.getElementById('calculatorForm');
    const analyticalMethodInput = document.getElementById('analyticalMethod');
    const errorContainer = document.getElementById('errorContainer');
    const outputContainer = document.getElementById('outputContainer');

    analyticalMethodInput.addEventListener('change', handleAnalyticalMethodChange);
    calculatorForm.addEventListener('submit', handleCalculate);

    handleAnalyticalMethodChange();
});

function handleAnalyticalMethodChange() {
    const analyticalMethod = document.getElementById('analyticalMethod').value;
    const totalLayersInput = document.getElementById('totalLayers');

    const allowedLayers = analyticalMethod === 'gamma'
        ? [3, 5]
        : [3, 5, 7, 9];

    const currentValue = Number(totalLayersInput.value);
    totalLayersInput.innerHTML = '';

    allowedLayers.forEach((layerCount) => {
        const option = document.createElement('option');
        option.value = layerCount;
        option.textContent = `${layerCount} Layers`;

        if (layerCount === currentValue) {
            option.selected = true;
        }

        totalLayersInput.appendChild(option);
    });

    if (!allowedLayers.includes(currentValue)) {
        totalLayersInput.value = allowedLayers[0];
    }
}

function handleCalculate(event) {
    event.preventDefault();

    clearError();

    try {
        const input = getCalculatorInput();
        const materialGrade = MaterialGrade.findByName(input.gradeName);

        if (!materialGrade) {
            throw new Error(`Grade ${input.gradeName} tidak ditemukan.`);
        }

        const cltLayup = CLTLayupType.createDefaultLayup(
            input.totalLayers,
            input.thicknessEachLayer,
            materialGrade,
            input.length,
            input.beff
        );

        const calculator = createCalculatorByMethod(input.analyticalMethod);
        const result = calculator.calculate(cltLayup);

        renderResult(result);
    } catch (error) {
        renderError(error.message);
    }
}

function getCalculatorInput() {
    return {
        analyticalMethod: document.getElementById('analyticalMethod').value,
        gradeName: document.getElementById('grade').value,
        totalLayers: Number(document.getElementById('totalLayers').value),
        thicknessEachLayer: Number(document.getElementById('thicknessEachLayer').value),
        length: Number(document.getElementById('length').value),
        beff: Number(document.getElementById('beff').value),
    };
}

function createCalculatorByMethod(analyticalMethod) {
    if (analyticalMethod === 'shear') {
        return new ShearAnalogyMethod();
    }

    if (analyticalMethod === 'gamma') {
        return new GammaMethod();
    }

    throw new Error('Analytical method tidak valid.');
}

function renderResult(result) {
    const outputContainer = document.getElementById('outputContainer');

    outputContainer.innerHTML = `
        <div class="mb-4">
            <h5>Summary</h5>
            <table class="table table-bordered">
                <tbody>
                    <tr>
                        <th>Analytical Method</th>
                        <td>${result.method}</td>
                    </tr>
                    <tr>
                        <th>Layer Count</th>
                        <td>${result.layerCount}</td>
                    </tr>
                    <tr>
                        <th>Total Thickness</th>
                        <td>${formatNumber(result.totalThickness)} mm</td>
                    </tr>
                    <tr>
                        <th>Length</th>
                        <td>${formatNumber(result.length)} m</td>
                    </tr>
                    <tr>
                        <th>beff</th>
                        <td>${formatNumber(result.beff)} mm</td>
                    </tr>
                    <tr>
                        <th>EI eff</th>
                        <td><strong>${result.getFormattedEffectiveFlexuralStiffness()} ${result.unit}</strong></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div>
            <h5>Layer Calculation Detail</h5>
            ${renderLayerResultTable(result)}
        </div>
    `;
}

function renderLayerResultTable(result) {
    if (result.method === 'Gamma') {
        return renderGammaLayerResultTable(result.layers);
    }

    return renderShearAnalogyLayerResultTable(result.layers);
}

function renderShearAnalogyLayerResultTable(layers) {
    const rows = layers.map((layer) => {
        return `
            <tr>
                <td>${layer.layerName}</td>
                <td>${formatNumber(layer.thickness)}</td>
                <td>${formatNumber(layer.position)}</td>
                <td>${formatNumber(layer.angle)}</td>
                <td>${formatNumber(layer.eiXX)}</td>
                <td>${formatExponential(layer.localInertia)}</td>
                <td>${formatExponential(layer.transferInertia)}</td>
                <td>${formatExponential(layer.effectiveStiffness)}</td>
            </tr>
        `;
    }).join('');

    return `
        <div class="table-responsive">
            <table class="table table-bordered table-sm">
                <thead>
                    <tr>
                        <th>Layer</th>
                        <th>ti (mm)</th>
                        <th>yi / hi</th>
                        <th>θi (°)</th>
                        <th>Ei,XX (MPa)</th>
                        <th>beff ti³/12</th>
                        <th>beff ti hi²</th>
                        <th>EiIi</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        </div>
    `;
}

function renderGammaLayerResultTable(layers) {
    const rows = layers.map((layer) => {
        return `
            <tr>
                <td>${layer.layerName}</td>
                <td>${formatNumber(layer.thickness)}</td>
                <td>${formatNumber(layer.angle)}</td>
                <td>${formatNumber(layer.eiXX)}</td>
                <td>${formatNumber(layer.distanceFromNeutralAxis)}</td>
                <td>${formatNumber(layer.gamma)}</td>
                <td>${formatExponential(layer.localInertia)}</td>
                <td>${formatExponential(layer.transferInertia)}</td>
                <td>${formatExponential(layer.effectiveStiffness)}</td>
            </tr>
        `;
    }).join('');

    return `
        <div class="table-responsive">
            <table class="table table-bordered table-sm">
                <thead>
                    <tr>
                        <th>Layer</th>
                        <th>ti (mm)</th>
                        <th>θi (°)</th>
                        <th>Ei,XX (MPa)</th>
                        <th>ai (mm)</th>
                        <th>γ</th>
                        <th>beff ti³/12</th>
                        <th>beff ti ai²</th>
                        <th>EI eff</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        </div>
    `;
}

function renderError(message) {
    const errorContainer = document.getElementById('errorContainer');

    errorContainer.innerHTML = `
        <div class="alert alert-danger">
            ${message}
        </div>
    `;
}

function clearError() {
    const errorContainer = document.getElementById('errorContainer');
    errorContainer.innerHTML = '';
}

function formatNumber(value) {
    return Number(value).toLocaleString('en-US', {
        maximumFractionDigits: 2,
    });
}

function formatExponential(value) {
    return Number(value).toExponential(2);
}