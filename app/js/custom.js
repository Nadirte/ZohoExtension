

console.log("[Nadir] Custom JS Loaded");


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
        "name": "Nadir Hussain",
        "id": "6774668000000560001"
      },
      "alias": null,
      "id": "6774668000000560001",
      "sandboxDeveloper": false,
      "first_name": "Nadir",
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
        "name": "Nadir Hussain",
        "id": "6774668000000560001"
      },
      "zuid": "886861174",
      "confirm": true,
      "locale_code": "en_US",
      "full_name": "Nadir Hussain",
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

// email from mockUserInfo should be verified using this API endpoint
// Base_URL is already defined at the top of the file: "http://localhost:5001/api/verify_zoho"
// this endpoint will return user information based on the provided email
// response of api:
// return jsonify({
//             "success": True,
//             "token": jwt_token,
//             "user": {
//                 "id": account_id,
//                 "email": account_email,
//                 "first_name": first_name,
//                 "last_name": last_name,
//                 "user_type": user_type,
//                 "is_admin": is_admin
//             }
//         }), 200

// if user is verified, we will get user information along with jwt token and let the user access the iframe dashboard without login