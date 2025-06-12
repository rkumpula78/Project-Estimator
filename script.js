// Global variables
let projectData = {
    name: '',
    type: '',
    squareFootage: 0,
    timeline: 0,
    materials: [],
    labor: [],
    equipment: [],
    indirectCosts: {
        permits: 0,
        insurance: 0,
        utilities: 0,
        admin: 0
    },
    markup: {
        overhead: 10,
        profit: 10,
        contingency: 15
    }
};

// API Configuration
const API_BASE_URL = 'http://localhost:5001/api';

// API Helper Functions
async function apiCall(endpoint, method = 'GET', data = null) {
    const config = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        }
    };
    
    if (data) {
        config.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        showMessage(`API Error: ${error.message}`, 'error');
        return null;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    calculateTotals();
    loadMaterials();
    
    // Check for n8n-generated estimates
    setTimeout(() => {
        checkForN8nEstimates();
    }, 2000); // Check after 2 seconds to let the UI load
});

// Set up all event listeners
function setupEventListeners() {
    // Add event listeners for all inputs to trigger calculations
    document.addEventListener('input', function(e) {
        if (e.target.matches('input, select')) {
            calculateTotals();
        }
    });

    // Project type change handler
    document.getElementById('project-type').addEventListener('change', function() {
        loadProjectTemplate(this.value);
    });
}

// Add new cost item to a section
function addItem(sectionId) {
    const section = document.getElementById(sectionId);
    const costItems = section; // The section element IS the cost-items container
    
    const newItem = document.createElement('div');
    newItem.className = 'cost-item';
    
    let placeholders = {};
    switch(sectionId) {
        case 'materials-section':
            placeholders = {
                description: 'Material description',
                quantity: 'Quantity',
                price: 'Unit price'
            };
            break;
        case 'labor-section':
            placeholders = {
                description: 'Labor task',
                quantity: 'Hours',
                price: 'Rate per hour'
            };
            break;
        case 'equipment-section':
            placeholders = {
                description: 'Equipment description',
                quantity: 'Days',
                price: 'Daily rate'
            };
            break;
    }
    
    newItem.innerHTML = `
        <input type="text" placeholder="${placeholders.description}" class="item-description">
        <input type="number" placeholder="${placeholders.quantity}" class="item-quantity">
        <input type="number" placeholder="${placeholders.price}" class="item-price" step="0.01">
        <span class="item-total">$0.00</span>
        <button class="remove-item" onclick="removeItem(this)">Remove</button>
    `;
    
    costItems.appendChild(newItem);
    calculateTotals();
}

// Remove cost item
function removeItem(button) {
    const costItem = button.closest('.cost-item');
    const section = costItem.closest('.cost-section');
    
    // Prevent removing the last item
    const remainingItems = section.querySelectorAll('.cost-item');
    if (remainingItems.length > 1) {
        costItem.remove();
        calculateTotals();
    } else {
        showMessage('Cannot remove the last item. Please keep at least one item per section.', 'error');
    }
}

// Calculate all totals
function calculateTotals() {
    const materials = calculateSectionTotal('materials-section');
    const labor = calculateSectionTotal('labor-section');
    const equipment = calculateSectionTotal('equipment-section');
    const indirect = calculateIndirectCosts();
    
    const subtotal = materials + labor + equipment + indirect;
    const overheadPercent = parseFloat(document.getElementById('overhead').value) || 0;
    const profitPercent = parseFloat(document.getElementById('profit').value) || 0;
    const contingencyPercent = parseFloat(document.getElementById('contingency').value) || 0;
    
    const overheadAmount = subtotal * (overheadPercent / 100);
    const profitAmount = (subtotal + overheadAmount) * (profitPercent / 100);
    const contingencyAmount = (subtotal + overheadAmount + profitAmount) * (contingencyPercent / 100);
    
    const finalTotal = subtotal + overheadAmount + profitAmount + contingencyAmount;
    
    // Update display
    document.getElementById('materials-total').textContent = formatCurrency(materials);
    document.getElementById('labor-total').textContent = formatCurrency(labor);
    document.getElementById('equipment-total').textContent = formatCurrency(equipment);
    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('overhead-amount').textContent = formatCurrency(overheadAmount);
    document.getElementById('profit-amount').textContent = formatCurrency(profitAmount);
    document.getElementById('contingency-amount').textContent = formatCurrency(contingencyAmount);
    document.getElementById('final-total').textContent = formatCurrency(finalTotal);
}

// Calculate total for a specific section
function calculateSectionTotal(sectionId) {
    const section = document.getElementById(sectionId);
    const items = section.querySelectorAll('.cost-item');
    let total = 0;
    
    items.forEach(item => {
        const quantity = parseFloat(item.querySelector('.item-quantity').value) || 0;
        const price = parseFloat(item.querySelector('.item-price').value) || 0;
        const itemTotal = quantity * price;
        
        item.querySelector('.item-total').textContent = formatCurrency(itemTotal);
        total += itemTotal;
    });
    
    return total;
}

// Calculate indirect costs
function calculateIndirectCosts() {
    const permits = parseFloat(document.getElementById('permits').value) || 0;
    const insurance = parseFloat(document.getElementById('insurance').value) || 0;
    const utilities = parseFloat(document.getElementById('utilities').value) || 0;
    const admin = parseFloat(document.getElementById('admin').value) || 0;
    
    return permits + insurance + utilities + admin;
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Load project template based on type
function loadProjectTemplate(projectType) {
    if (!projectType) return;
    
    const templates = {
        kitchen: {
            materials: [
                { description: 'Cabinets', quantity: 1, price: 5000 },
                { description: 'Countertops', quantity: 25, price: 150 },
                { description: 'Appliances', quantity: 1, price: 8000 },
                { description: 'Flooring (sq ft)', quantity: 200, price: 8 },
                { description: 'Paint & Supplies', quantity: 1, price: 300 }
            ],
            labor: [
                { description: 'Demolition', hours: 16, rate: 50 },
                { description: 'Cabinet Installation', hours: 24, rate: 75 },
                { description: 'Countertop Installation', hours: 8, rate: 85 },
                { description: 'Flooring Installation', hours: 16, rate: 65 },
                { description: 'Painting', hours: 12, rate: 45 }
            ],
            equipment: [
                { description: 'Dumpster Rental', days: 7, rate: 80 },
                { description: 'Power Tools', days: 10, rate: 25 }
            ],
            indirectCosts: { permits: 500, insurance: 200, utilities: 150, admin: 300 }
        },
        bathroom: {
            materials: [
                { description: 'Vanity & Sink', quantity: 1, price: 1200 },
                { description: 'Toilet', quantity: 1, price: 400 },
                { description: 'Shower/Tub', quantity: 1, price: 2500 },
                { description: 'Tile (sq ft)', quantity: 100, price: 12 },
                { description: 'Fixtures & Hardware', quantity: 1, price: 800 }
            ],
            labor: [
                { description: 'Demolition', hours: 12, rate: 50 },
                { description: 'Plumbing Rough-in', hours: 16, rate: 95 },
                { description: 'Tile Installation', hours: 20, rate: 70 },
                { description: 'Fixture Installation', hours: 8, rate: 85 },
                { description: 'Finishing Work', hours: 10, rate: 60 }
            ],
            equipment: [
                { description: 'Tile Saw Rental', days: 3, rate: 45 },
                { description: 'Plumbing Tools', days: 5, rate: 30 }
            ],
            indirectCosts: { permits: 300, insurance: 150, utilities: 100, admin: 200 }
        }
    };
    
    if (templates[projectType]) {
        loadTemplate(templates[projectType]);
        showMessage(`${projectType.charAt(0).toUpperCase() + projectType.slice(1)} template loaded successfully!`, 'success');
    }
}

// Load template data into the form
function loadTemplate(template) {
    // Clear existing items (keep one empty item per section)
    clearSection('materials-section');
    clearSection('labor-section');
    clearSection('equipment-section');
    
    // Load materials
    template.materials.forEach((item, index) => {
        if (index > 0) addItem('materials-section');
        const items = document.querySelectorAll('#materials-section .cost-item');
        const currentItem = items[index];
        currentItem.querySelector('.item-description').value = item.description;
        currentItem.querySelector('.item-quantity').value = item.quantity;
        currentItem.querySelector('.item-price').value = item.price;
    });
    
    // Load labor
    template.labor.forEach((item, index) => {
        if (index > 0) addItem('labor-section');
        const items = document.querySelectorAll('#labor-section .cost-item');
        const currentItem = items[index];
        currentItem.querySelector('.item-description').value = item.description;
        currentItem.querySelector('.item-quantity').value = item.hours;
        currentItem.querySelector('.item-price').value = item.rate;
    });
    
    // Load equipment
    template.equipment.forEach((item, index) => {
        if (index > 0) addItem('equipment-section');
        const items = document.querySelectorAll('#equipment-section .cost-item');
        const currentItem = items[index];
        currentItem.querySelector('.item-description').value = item.description;
        currentItem.querySelector('.item-quantity').value = item.days;
        currentItem.querySelector('.item-price').value = item.rate;
    });
    
    // Load indirect costs
    document.getElementById('permits').value = template.indirectCosts.permits;
    document.getElementById('insurance').value = template.indirectCosts.insurance;
    document.getElementById('utilities').value = template.indirectCosts.utilities;
    document.getElementById('admin').value = template.indirectCosts.admin;
    
    calculateTotals();
}

// Clear section (keep one empty item)
function clearSection(sectionId) {
    const section = document.getElementById(sectionId);
    const items = section.querySelectorAll('.cost-item');
    
    // Remove all but the first item
    for (let i = 1; i < items.length; i++) {
        items[i].remove();
    }
    
    // Clear the first item
    const firstItem = items[0];
    firstItem.querySelector('.item-description').value = '';
    firstItem.querySelector('.item-quantity').value = '';
    firstItem.querySelector('.item-price').value = '';
}

// Generate estimate document
function generateEstimate() {
    const projectName = document.getElementById('project-name').value || 'Untitled Project';
    const projectType = document.getElementById('project-type').value || 'General Remodel';
    const squareFootage = document.getElementById('square-footage').value || 'N/A';
    const timeline = document.getElementById('timeline').value || 'N/A';
    
    // Collect all project data
    const estimateData = {
        projectInfo: {
            name: projectName,
            type: projectType,
            squareFootage: squareFootage,
            timeline: timeline,
            date: new Date().toLocaleDateString()
        },
        materials: collectSectionData('materials-section'),
        labor: collectSectionData('labor-section'),
        equipment: collectSectionData('equipment-section'),
        indirectCosts: {
            permits: parseFloat(document.getElementById('permits').value) || 0,
            insurance: parseFloat(document.getElementById('insurance').value) || 0,
            utilities: parseFloat(document.getElementById('utilities').value) || 0,
            admin: parseFloat(document.getElementById('admin').value) || 0
        },
        totals: {
            materials: calculateSectionTotal('materials-section'),
            labor: calculateSectionTotal('labor-section'),
            equipment: calculateSectionTotal('equipment-section'),
            indirect: calculateIndirectCosts(),
            subtotal: parseFloat(document.getElementById('subtotal').textContent.replace(/[^0-9.-]+/g, "")),
            overhead: parseFloat(document.getElementById('overhead-amount').textContent.replace(/[^0-9.-]+/g, "")),
            profit: parseFloat(document.getElementById('profit-amount').textContent.replace(/[^0-9.-]+/g, "")),
            contingency: parseFloat(document.getElementById('contingency-amount').textContent.replace(/[^0-9.-]+/g, "")),
            final: parseFloat(document.getElementById('final-total').textContent.replace(/[^0-9.-]+/g, ""))
        }
    };
    
    // Create and download estimate as JSON
    const dataStr = JSON.stringify(estimateData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectName.replace(/[^a-z0-9]/gi, '_')}_estimate.json`;
    link.click();
    
    showMessage('Estimate generated and downloaded successfully!', 'success');
}

// Collect data from a section
function collectSectionData(sectionId) {
    const section = document.getElementById(sectionId);
    const items = section.querySelectorAll('.cost-item');
    const data = [];
    
    items.forEach(item => {
        const description = item.querySelector('.item-description').value;
        const quantity = parseFloat(item.querySelector('.item-quantity').value) || 0;
        const price = parseFloat(item.querySelector('.item-price').value) || 0;
        
        if (description || quantity || price) {
            data.push({
                description: description,
                quantity: quantity,
                price: price,
                total: quantity * price
            });
        }
    });
    
    return data;
}

// Save project to database
async function saveProject() {
    const projectName = document.getElementById('project-name').value || 'Untitled Project';
    
    // Collect all line items from all sections
    const materials = collectSectionData('materials-section');
    const labor = collectSectionData('labor-section');
    const equipment = collectSectionData('equipment-section');
    
    // Combine all line items with their categories
    const lineItems = [
        ...materials.map(item => ({...item, category: 'materials'})),
        ...labor.map(item => ({...item, category: 'labor'})),
        ...equipment.map(item => ({...item, category: 'equipment'}))
    ];
    
    const projectData = {
        name: projectName,
        project_type: document.getElementById('project-type').value,
        square_footage: parseFloat(document.getElementById('square-footage').value) || null,
        estimated_timeline: parseInt(document.getElementById('timeline').value) || null,
        estimated_total: parseFloat(document.getElementById('final-total').textContent.replace(/[^0-9.-]+/g, "")),
        line_items: lineItems,
        notes: `Overhead: ${document.getElementById('overhead').value}%, Profit: ${document.getElementById('profit').value}%, Contingency: ${document.getElementById('contingency').value}%`
    };
    
    const result = await apiCall('/projects', 'POST', projectData);
    if (result) {
        showMessage('Project saved to database successfully!', 'success');
        return result;
    }
}

// ADVANCED N8N WORKFLOW INTEGRATION
async function triggerAdvancedWorkflow() {
    try {
        // Validate required fields
        const projectType = document.getElementById('project-type').value;
        const squareFootage = document.getElementById('square-footage').value;
        const clientName = document.getElementById('client-name').value;
        
        if (!projectType) {
            showMessage('Please select a project type before triggering the advanced workflow.', 'error');
            return;
        }
        
        if (!squareFootage) {
            showMessage('Please enter square footage before triggering the advanced workflow.', 'error');
            return;
        }
        
        if (!clientName) {
            showMessage('Please enter client name for the advanced workflow.', 'error');
            return;
        }
        
        // Show loading state
        const advancedButton = document.querySelector('.btn.advanced');
        const originalText = advancedButton.innerHTML;
        advancedButton.innerHTML = '⏳ Processing Advanced Estimate...';
        advancedButton.disabled = true;
        
        // Collect comprehensive project data
        const workflowData = {
            project_type: projectType,
            square_footage: parseFloat(squareFootage),
            estimated_timeline: parseInt(document.getElementById('timeline').value) || null,
            client_name: clientName,
            client_email: document.getElementById('client-email').value,
            client_phone: document.getElementById('client-phone').value,
            address: document.getElementById('project-address').value,
            
            // Include any existing manual estimates for comparison
            manual_estimate: {
                materials_total: calculateSectionTotal('materials-section'),
                labor_total: calculateSectionTotal('labor-section'),
                equipment_total: calculateSectionTotal('equipment-section'),
                indirect_total: calculateIndirectCosts(),
                final_total: parseFloat(document.getElementById('final-total').textContent.replace(/[^0-9.-]+/g, "")) || 0
            },
            
            // Material preferences from existing selections
            material_preferences: {
                overhead_percent: document.getElementById('overhead').value,
                profit_percent: document.getElementById('profit').value,
                contingency_percent: document.getElementById('contingency').value
            },
            
            // Source tracking
            source: 'frontend_manual_tool',
            timestamp: new Date().toISOString()
        };
        
        console.log('Triggering n8n workflow with data:', workflowData);
        
        // Send to our backend, which will forward to n8n
        const result = await apiCall('/n8n/trigger-estimate', 'POST', workflowData);
        
        if (result && result.success) {
            showMessage('🎉 Advanced estimation workflow triggered successfully! The comprehensive estimate will be processed with historical data, real-time pricing, and automatic client communication.', 'success');
            
            // If the workflow provided immediate data, update the UI
            if (result.workflow_response && result.workflow_response.estimate) {
                showMessage('📊 Advanced estimate received! Check your email for the detailed report.', 'success');
            }
        } else {
            throw new Error(result?.error || 'Failed to trigger workflow');
        }
        
    } catch (error) {
        console.error('Advanced workflow error:', error);
        showMessage(`❌ Advanced workflow failed: ${error.message}. You can still use the manual estimation tool above.`, 'error');
    } finally {
        // Restore button state
        const advancedButton = document.querySelector('.btn.advanced');
        advancedButton.innerHTML = originalText;
        advancedButton.disabled = false;
    }
}

// Enhanced API analytics for n8n integration
async function getProjectAnalytics() {
    try {
        const analytics = await apiCall('/analytics/cost-accuracy');
        if (analytics) {
            console.log('Cost accuracy analytics:', analytics);
            return analytics;
        }
    } catch (error) {
        console.error('Failed to fetch analytics:', error);
    }
}

// Check for n8n-generated estimates
async function checkForN8nEstimates() {
    try {
        const projects = await apiCall('/projects');
        const n8nProjects = projects?.filter(p => p.status === 'n8n_generated') || [];
        
        if (n8nProjects.length > 0) {
            showMessage(`📋 ${n8nProjects.length} advanced estimates are available. Check the projects database.`, 'success');
        }
        
        return n8nProjects;
    } catch (error) {
        console.error('Failed to check n8n estimates:', error);
    }
}

// Load saved template (placeholder for future implementation)
function loadSavedTemplate() {
    showMessage('Load saved template feature coming soon!', 'info');
}

// Load materials from database
async function loadMaterials() {
    const materials = await apiCall('/materials');
    if (materials) {
        window.materialsDatabase = materials;
        console.log('Materials loaded:', materials.length);
    }
}

// Get materials by category
function getMaterialsByCategory(category) {
    if (!window.materialsDatabase) return [];
    return window.materialsDatabase.filter(material => 
        material.category.toLowerCase() === category.toLowerCase()
    );
}

// Add material suggestions to input fields
function setupMaterialSuggestions() {
    // This could be enhanced to show dropdown suggestions
    // For now, we'll keep it simple and load in the background
}

// Load projects from database
async function loadProjects() {
    const projects = await apiCall('/projects');
    if (projects) {
        console.log('Projects loaded:', projects.length);
        return projects;
    }
    return [];
}

// Get project history for analytics
async function getProjectHistory() {
    const projects = await loadProjects();
    const completed = projects.filter(p => p.status === 'completed');
    
    if (completed.length === 0) return null;
    
    // Calculate average cost per sq ft by project type
    const analytics = {};
    completed.forEach(project => {
        if (!analytics[project.project_type]) {
            analytics[project.project_type] = {
                projects: [],
                avgCostPerSqFt: 0,
                avgTimeline: 0
            };
        }
        analytics[project.project_type].projects.push(project);
    });
    
    // Calculate averages
    Object.keys(analytics).forEach(type => {
        const projects = analytics[type].projects;
        const validProjects = projects.filter(p => p.square_footage && p.actual_total);
        
        if (validProjects.length > 0) {
            analytics[type].avgCostPerSqFt = validProjects.reduce((sum, p) => 
                sum + (p.actual_total / p.square_footage), 0) / validProjects.length;
            analytics[type].avgTimeline = projects.reduce((sum, p) => 
                sum + (p.actual_timeline || p.estimated_timeline), 0) / projects.length;
        }
    });
    
    return analytics;
}

// Enhanced template loading with historical data
async function loadProjectTemplateWithHistory(projectType) {
    const history = await getProjectHistory();
    
    if (history && history[projectType]) {
        const historical = history[projectType];
        showMessage(`Loading template with data from ${historical.projects.length} similar projects. Avg: $${Math.round(historical.avgCostPerSqFt)}/sq ft`, 'success');
    }
    
    // Load the regular template
    loadProjectTemplate(projectType);
}

// Show message to user
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.textContent = message;
    
    document.querySelector('.container').appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
} 