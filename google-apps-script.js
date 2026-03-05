/**
 * Unika Tech Shop - Google Apps Script
 * 
 * This script handles data synchronization between the Unika Tech Shop web app 
 * and Google Sheets. It manages Products, Categories, Orders, Chat History, and Settings.
 * 
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Sheet.
 * 2. Go to Extensions > Apps Script.
 * 3. Delete any existing code and paste this entire script.
 * 4. Click "Deploy" > "New Deployment".
 * 5. Select "Web App".
 * 6. Set "Execute as" to "Me" and "Who has access" to "Anyone".
 * 7. Click "Deploy" and copy the "Web App URL".
 * 8. Paste this URL into the Admin > Settings section of your Unika Tech Shop app.
 */

function doGet(e) {
  var action = e.parameter.action;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (action === "verifyAdmin") {
    var username = e.parameter.username;
    var password = e.parameter.password;
    var sheet = getOrCreateSheet(ss, "Admins");
    var data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      sheet.appendRow(["Username", "Password"]);
      sheet.appendRow(["admin", "admin123"]);
      data = sheet.getDataRange().getValues();
    }
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === username && data[i][1] === password) {
        return ContentService.createTextOutput(JSON.stringify({ status: "success", verified: true }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success", verified: false }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "getData") {
    try {
      var productsSheet = getOrCreateSheet(ss, "Products");
      var productsData = productsSheet.getDataRange().getValues();
      var products = [];
      
      if (productsData.length > 1) {
        for (var i = 1; i < productsData.length; i++) {
          var row = productsData[i];
          if (!row[0]) continue;
          var product = {
            id: String(row[0]),
            name: row[1],
            description: row[2],
            price: Number(row[3]),
            category: row[4],
            image: row[5],
            specs: {},
            season: row[7] || "None",
            ram: row[8] || "",
            rom: row[9] || ""
          };
          try {
            product.specs = JSON.parse(row[6]);
          } catch (e) {
            product.specs = {};
          }
          products.push(product);
        }
      }

      var categoriesSheet = getOrCreateSheet(ss, "Categories");
      var categoriesData = categoriesSheet.getDataRange().getValues();
      var categories = ["All"];
      
      if (categoriesData.length > 1) {
        for (var i = 1; i < categoriesData.length; i++) {
          if (categoriesData[i][0] && categoriesData[i][0] !== "All") {
            categories.push(categoriesData[i][0]);
          }
        }
      }

      var seasonsSheet = getOrCreateSheet(ss, "Seasons");
      var seasonsData = seasonsSheet.getDataRange().getValues();
      var seasons = ["None", "Spring", "Summer", "Fall", "Winter"];
      
      if (seasonsData.length > 1) {
        seasons = [];
        for (var i = 1; i < seasonsData.length; i++) {
          if (seasonsData[i][0]) {
            seasons.push(seasonsData[i][0]);
          }
        }
      }

      var ordersSheet = getOrCreateSheet(ss, "Orders");
      var ordersData = ordersSheet.getDataRange().getValues();
      var orders = [];
      
      if (ordersData.length > 1) {
        for (var i = 1; i < ordersData.length; i++) {
          var row = ordersData[i];
          if (!row[0]) continue;
          var order = {
            id: String(row[0]),
            customer: row[1],
            email: row[2],
            phone: String(row[3]),
            city: row[4],
            thana: row[5],
            fullLocation: row[6],
            paymentMethod: row[7],
            transactionId: row[8],
            date: row[9],
            total: row[10],
            status: row[11],
            items: []
          };
          try {
            order.items = JSON.parse(row[12]);
          } catch (e) {
            order.items = [];
          }
          orders.push(order);
        }
      }

      var settingsSheet = getOrCreateSheet(ss, "Settings");
      var settingsData = settingsSheet.getDataRange().getValues();
      var banner = { text: '🌱 Spring Refresh Sale', discount: 'Up to 20% off on outdoor tech & accessories' };
      
      if (settingsData.length > 1) {
        for (var i = 1; i < settingsData.length; i++) {
          if (settingsData[i][0] === "Banner Text") banner.text = settingsData[i][1];
          if (settingsData[i][0] === "Banner Discount") banner.discount = settingsData[i][1];
        }
      }

      return ContentService.createTextOutput(JSON.stringify({ 
        status: "success", 
        data: {
          products: products,
          categories: categories,
          seasons: seasons,
          orders: orders,
          banner: banner
        }
      })).setMimeType(ContentService.MimeType.JSON);
    } catch (error) {
      return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }
  
  return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Invalid action" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (data.products) syncProducts(ss, data.products);
    if (data.categories) syncCategories(ss, data.categories);
    if (data.seasons) syncSeasons(ss, data.seasons);
    if (data.orders) syncOrders(ss, data.orders);
    if (data.chats) syncChatHistory(ss, data.chats);
    if (data.banner) syncSettings(ss, data.banner);
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "Data synced successfully" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function syncProducts(ss, products) {
  var sheet = getOrCreateSheet(ss, "Products");
  sheet.clearContents();
  var headers = ["ID", "Name", "Description", "Price", "Category", "Image", "Specs", "Season", "RAM", "ROM"];
  sheet.appendRow(headers);
  
  products.forEach(function(p) {
    sheet.appendRow([
      p.id,
      p.name,
      p.description,
      p.price,
      p.category,
      p.image,
      JSON.stringify(p.specs),
      p.season || "None",
      p.ram || "",
      p.rom || ""
    ]);
  });
}

function syncCategories(ss, categories) {
  var sheet = getOrCreateSheet(ss, "Categories");
  sheet.clearContents();
  sheet.appendRow(["Name"]);
  
  categories.forEach(function(cat) {
    if (cat !== "All") {
      sheet.appendRow([cat]);
    }
  });
}

function syncSeasons(ss, seasons) {
  var sheet = getOrCreateSheet(ss, "Seasons");
  sheet.clearContents();
  sheet.appendRow(["Name"]);
  
  seasons.forEach(function(s) {
    sheet.appendRow([s]);
  });
}

function syncOrders(ss, orders) {
  var sheet = getOrCreateSheet(ss, "Orders");
  var existingIds = {};
  var data = sheet.getDataRange().getValues();
  
  if (data.length > 1 && data[0][0] === "Order ID") {
    for (var i = 1; i < data.length; i++) {
      if (data[i][0]) {
        existingIds[String(data[i][0])] = i + 1;
      }
    }
  } else {
    sheet.clearContents();
    sheet.appendRow(["Order ID", "Customer", "Email", "Phone", "City", "Thana", "Full Location", "Payment Method", "Transaction ID", "Date", "Total", "Status", "Items"]);
  }
  
  orders.forEach(function(o) {
    var rowData = [
      String(o.id),
      o.customer,
      o.email,
      String(o.phone),
      o.city,
      o.thana,
      o.fullLocation,
      o.paymentMethod,
      o.transactionId || "",
      o.date,
      o.total,
      o.status,
      JSON.stringify(o.items)
    ];
    
    var rowId = String(o.id);
    if (existingIds[rowId]) {
      sheet.getRange(existingIds[rowId], 1, 1, rowData.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }
  });
}

function syncChatHistory(ss, chats) {
  var sheet = getOrCreateSheet(ss, "ChatHistory");
  var headers = ["Chat ID", "User Name", "User Email", "WhatsApp", "Message ID", "Sender", "Text", "Timestamp"];
  
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
  
  // Get existing message IDs to avoid duplicates
  var existingMessageIds = {};
  var data = sheet.getDataRange().getValues();
  if (data.length > 1) {
    for (var i = 1; i < data.length; i++) {
      if (data[i][4]) { // Message ID column
        existingMessageIds[String(data[i][4])] = true;
      }
    }
  }
  
  chats.forEach(function(chat) {
    if (chat && chat.user && chat.messages && chat.messages.length > 0) {
      chat.messages.forEach(function(msg, index) {
        var messageId = chat.id + "_" + (msg.id || index);
        if (!existingMessageIds[messageId]) {
          sheet.appendRow([
            chat.id,
            chat.user.name || "Unknown",
            chat.user.email || "N/A",
            chat.user.whatsapp || "N/A",
            messageId,
            msg.sender,
            msg.text,
            msg.timestamp
          ]);
          existingMessageIds[messageId] = true;
        }
      });
    }
  });
}

function syncSettings(ss, banner) {
  var sheet = getOrCreateSheet(ss, "Settings");
  sheet.clearContents();
  sheet.appendRow(["Key", "Value"]);
  sheet.appendRow(["Banner Text", banner.text]);
  sheet.appendRow(["Banner Discount", banner.discount]);
  sheet.appendRow(["Last Sync", new Date().toISOString()]);
}

function getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}
