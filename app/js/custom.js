

console.log("[Retreva] Custom JS Loaded");


function initializeWidget()
{
	console.log("[Retreva] Initializing widget...");
	/*
	 * Subscribe to the EmbeddedApp onPageLoad event before initializing the widget 
	 */
	ZOHO.embeddedApp.on("PageLoad",function(data)
	{
		console.log("[Retreva] PageLoad Event Invoked with data:", data);
		/*
	 	 * Verify if EntityInformation is Passed 
	 	 */
		if(data && data.Entity)
		{
			console.log("[Retreva] Entity information found:", data.Entity, data.EntityId);
			/*
		 	 * Fetch Information of Record passed in PageLoad
		 	 * and insert the response into the dom
		 	 */
			ZOHO.CRM.API.getRecord({Entity:data.Entity,RecordID:data.EntityId})
			.then(function(response)
			{
				console.log("[Retreva] Record information fetched:", response);
    			document.getElementById("recordInfo").innerHTML = JSON.stringify(response,null,2);
			})
			.catch(function(error) {
				console.error("[Retreva] Error fetching record info:", error);
				document.getElementById("recordInfo").innerHTML = '<div class="empty-state">❌ Error loading record data: ' + error.message + '</div>';
			});	
		} else {
			console.log("[Retreva] No entity information available in PageLoad data");
			document.getElementById("recordInfo").innerHTML = '<div class="empty-state">ℹ️ No specific record selected. This will populate when widget is opened from a CRM record.</div>';
		}

		console.log("[Retreva] Fetching Current User Information via Zoho SDK");
		/*
		 * Fetch Current User Information from CRM using Zoho SDK
		 * and insert the response into the dom
		 */
		ZOHO.CRM.CONFIG.getCurrentUser()
		.then(function(response)
		{
			console.log("[Retreva] Successfully fetched user info via SDK:", response);
			// Only update if we don't have user info from OAuth already
			const userInfoElement = document.getElementById("userInfo");
			if (userInfoElement && userInfoElement.innerHTML.includes('empty-state')) {
				userInfoElement.innerHTML = JSON.stringify(response,null,2);
			}
		})
		.catch(function(error) {
			console.error("[Retreva] Error fetching user info via SDK:", error);
	});
	
	})
	/*
	 * initialize the widget.
	 */
	ZOHO.embeddedApp.init();
	
	// Send mock user data to iframe after initialization
	// Wait a bit for iframe to load, then send the data
	setTimeout(() => {
		sendMockUserDataToIframe();
	}, 2000); // 2 second delay to ensure iframe is loaded
}

const mockUserInfo = {
  "users": [
    {
      "role": {
        "name": "CEO",
        "id": "6774668000000026005"
      },
      "distance_preference__s": "Miles",
      "microsoft": false,
      "locale": "en_US",
      "Modified_By": {
        "name": "Retreva Hussain",
        "id": "6774668000000560001"
      },
      "alias": null,
      "id": "6774668000000560001",
      "sandboxDeveloper": false,
      "first_name": "Retreva",
      "email": "admin@retreva.com",
      "Reporting_To": null,
      "status_reason__s": null,
      "created_time": "2025-05-08T13:23:58+05:00",
      "Modified_Time": "2025-05-08T13:23:58+05:00",
      "image_link": "https://contacts.zoho.com/file?ID=886861174&fs=thumb",
      "profile": {
        "name": "Administrator",
        "id": "6774668000000026011"
      },
      "last_name": "Hussain",
      "created_by": {
        "name": "Retreva Hussain",
        "id": "6774668000000560001"
      },
      "zuid": "886861174",
      "confirm": true,
      "locale_code": "en_US",
      "full_name": "Retreva Hussain",
      "territories": [],
      "phone": null,
      "status": "active"
    }
  ],
  "info": {
    "per_page": 200,
    "count": 1,
    "page": 1,
    "more_records": false
  },
  "$responseHeaders": {
    "x-ratelimit-remaining": null,
    "x-ratelimit-limit": null,
    "x-ratelimit-reset": null
  }
}

/**
 * Send user data to the React iframe
 */
function sendUserDataToIframe(userData) {
	console.log("[Retreva] Sending user data to iframe:", userData);
	
	const iframe = document.getElementById('retrevaIframe');
	if (iframe && iframe.contentWindow) {
		// Send message to React iframe
		iframe.contentWindow.postMessage({
			type: 'USER_DATA',
			payload: userData
		}, 'http://localhost:5173'); // Target origin for security
		
		console.log("[Retreva] User data sent to iframe successfully");
	} else {
		console.error("[Retreva] Iframe not found or not loaded yet");
	}
}

/**
 * Send mock user data to iframe
 */
function sendMockUserDataToIframe() {
	sendUserDataToIframe(mockUserInfo);
}
