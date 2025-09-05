

console.log("[Nadir] Custom JS Loaded");

// Check authentication on page load
window.addEventListener('DOMContentLoaded', function() {
	console.log("[Nadir] Page loaded, checking authentication...");
	// Check if user is already authenticated
	setTimeout(() => {
		checkSession();
	}, 1000);
});

function initializeWidget()
{
	console.log("[Nadir] Initializing widget...");
	/*
	 * Subscribe to the EmbeddedApp onPageLoad event before initializing the widget 
	 */
	ZOHO.embeddedApp.on("PageLoad",function(data)
	{
		console.log("[Nadir] PageLoad Event Invoked with data:", data);
		/*
	 	 * Verify if EntityInformation is Passed 
	 	 */
		if(data && data.Entity)
		{
			console.log("[Nadir] Entity information found:", data.Entity, data.EntityId);
			/*
		 	 * Fetch Information of Record passed in PageLoad
		 	 * and insert the response into the dom
		 	 */
			ZOHO.CRM.API.getRecord({Entity:data.Entity,RecordID:data.EntityId})
			.then(function(response)
			{
				console.log("[Nadir] Record information fetched:", response);
    			document.getElementById("recordInfo").innerHTML = JSON.stringify(response,null,2);
			})
			.catch(function(error) {
				console.error("[Nadir] Error fetching record info:", error);
				document.getElementById("recordInfo").innerHTML = '<div class="empty-state">❌ Error loading record data: ' + error.message + '</div>';
			});	
		} else {
			console.log("[Nadir] No entity information available in PageLoad data");
			document.getElementById("recordInfo").innerHTML = '<div class="empty-state">ℹ️ No specific record selected. This will populate when widget is opened from a CRM record.</div>';
		}

		console.log("[Nadir] Fetching Current User Information via Zoho SDK");
		/*
		 * Fetch Current User Information from CRM using Zoho SDK
		 * and insert the response into the dom
		 */
		ZOHO.CRM.CONFIG.getCurrentUser()
		.then(function(response)
		{
			console.log("[Nadir] Successfully fetched user info via SDK:", response);
			// Only update if we don't have user info from OAuth already
			const userInfoElement = document.getElementById("userInfo");
			if (userInfoElement && userInfoElement.innerHTML.includes('empty-state')) {
				userInfoElement.innerHTML = JSON.stringify(response,null,2);
			}
		})
		.catch(function(error) {
			console.error("[Nadir] Error fetching user info via SDK:", error);
		});
		
	})
	/*
	 * initialize the widget.
	 */
	ZOHO.embeddedApp.init();
}

// Session Management Functions

// Start OAuth flow on the same page (no popup)
async function startOAuth() {
	try {
		console.log('[Nadir] Starting OAuth flow on same page...');
		updateSessionStatus('Starting OAuth flow...');
		
		// Request OAuth authorization URL (no popup parameter)
		const response = await fetch('/oauth/authorize');
		console.log('[Nadir] OAuth authorization response:', response);
		const data = await response.json();
		console.log('[Nadir] OAuth authorization data:', data);

		if (response.ok && data.authUrl) {
			updateSessionStatus('Redirecting to OAuth authorization...');
			console.log('[Nadir] Redirecting to OAuth URL:', data.authUrl);
			
			// Redirect the current page to OAuth URL
			window.location.href = data.authUrl;
		} else {
			updateSessionStatus('Error starting OAuth: ' + JSON.stringify(data));
			console.error('OAuth error:', data);
		}
	} catch (error) {
		updateSessionStatus('Error: ' + error.message);
		console.error('OAuth fetch error:', error);
	}
}

// Check current session status
async function checkSession() {
	try {
		const response = await fetch('/api/session');
		const sessionData = await response.json();
		
		if (response.ok) {
			console.log('[Nadir] Session is active:', sessionData);
			updateSessionStatus('✅ Session active - Authenticated successfully!');
			
			// Display session data in the dedicated section
			document.getElementById("sessionData").innerHTML = JSON.stringify(sessionData, null, 2);
			
			// If session is active, automatically fetch and display user data
			await getAccessToken();
			await testAuthenticatedAPI();
			
		} else {
			console.log('[Nadir] No active session:', sessionData);
			updateSessionStatus('❌ No active session - Please authenticate first');
			document.getElementById("sessionData").innerHTML = '<div class="empty-state">⏳ No session data available</div>';
		}
	} catch (error) {
		console.error('[Nadir] Error checking session:', error);
		updateSessionStatus('❌ Error checking session: ' + error.message);
		document.getElementById("sessionData").innerHTML = '<div class="empty-state">❌ Error loading session data</div>';
	}
}

// Get access token
async function getAccessToken() {
	try {
		console.log('[Nadir] Getting access token...');
		const response = await fetch('/api/token');
		const tokenData = await response.json();
		
		if (response.ok) {
			console.log('[Nadir] Access token retrieved successfully');
			document.getElementById("tokenInfo").innerHTML = JSON.stringify(tokenData, null, 2);
			updateSessionStatus('🔑 Access token retrieved successfully');
			return tokenData;
		} else {
			console.error('[Nadir] Error getting token:', tokenData);
			document.getElementById("tokenInfo").innerHTML = '<div class="empty-state">❌ Error: ' + JSON.stringify(tokenData, null, 2) + '</div>';
			updateSessionStatus('❌ Error getting token: ' + JSON.stringify(tokenData));
			return null;
		}
	} catch (error) {
		console.error('[Nadir] Token fetch error:', error);
		document.getElementById("tokenInfo").innerHTML = '<div class="empty-state">❌ Error: ' + error.message + '</div>';
		updateSessionStatus('❌ Error: ' + error.message);
		return null;
	}
}

// Test authenticated API call
async function testAuthenticatedAPI() {
	try {
		console.log('[Nadir] Making authenticated API call...');
		updateSessionStatus('📡 Making authenticated API call...');
		
		const response = await fetch('/api/crm/users?type=CurrentUser');
		const userData = await response.json();
		
		if (response.ok) {
			console.log('[Nadir] Authenticated API call successful:', userData);
			document.getElementById("userInfo").innerHTML = JSON.stringify(userData, null, 2);
			updateSessionStatus('✅ Authenticated API call successful - User data loaded!');
		} else {
			console.error('[Nadir] API call failed:', userData);
			document.getElementById("userInfo").innerHTML = '<div class="empty-state">❌ Error: ' + JSON.stringify(userData, null, 2) + '</div>';
			updateSessionStatus('❌ API call failed: ' + JSON.stringify(userData));
		}
	} catch (error) {
		console.error('[Nadir] API call error:', error);
		document.getElementById("userInfo").innerHTML = '<div class="empty-state">❌ API call error: ' + error.message + '</div>';
		updateSessionStatus('❌ API call error: ' + error.message);
	}
}

// Helper function to update session status display
function updateSessionStatus(message) {
	const timestamp = new Date().toLocaleTimeString();
	const statusElement = document.getElementById("sessionStatus");
	if (statusElement) {
		statusElement.innerHTML = `[${timestamp}] ${message}`;
	}
}

// Utility function to make authenticated CRM API calls
async function makeCRMAPICall(endpoint, options = {}) {
	try {
		const url = `/api/crm${endpoint}`;
		const response = await fetch(url, {
			method: options.method || 'GET',
			headers: {
				'Content-Type': 'application/json',
				...options.headers
			},
			body: options.body ? JSON.stringify(options.body) : undefined
		});
		
		const data = await response.json();
		
		if (!response.ok) {
			throw new Error(`API call failed: ${JSON.stringify(data)}`);
		}
		
		return data;
	} catch (error) {
		console.error('CRM API call error:', error);
		throw error;
	}
}