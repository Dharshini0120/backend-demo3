# Facility Type & Service Line APIs

## 🎯 **Your Requirements Implemented**

### ✅ **API 1: Get Service Lines by Facility Type ID**
- **Input**: Facility Type ID
- **Process**: 
  1. Find service IDs from `facilityservice` table using facility type ID
  2. Filter `serviceline` table using those service IDs
  3. Return list of matching service lines

### ✅ **API 2: Enhanced getFacilityTypes**
- **Enhancement**: Added `id` field to existing `getAllFacilityTypes` response

---

## 🚀 **API Usage Examples**

### **1. Get All Facility Types (Enhanced with ID)**

```graphql
query GetAllFacilityTypes {
  getAllFacilityTypes {
    status
    message
    statusCode
    data {
      _id
      id          # ✅ NEW: Added ID field
      name
      description
      isActive
      createdAt
      updatedAt
    }
  }
}
```

**Sample Response:**
```json
{
  "data": {
    "getAllFacilityTypes": {
      "status": "success",
      "message": "Facility types retrieved successfully",
      "statusCode": 200,
      "data": [
        {
          "_id": "66bc123456789abcdef12345",
          "id": "66bc123456789abcdef12345",
          "name": "Academic Hospital",
          "description": "A teaching hospital affiliated with a medical school",
          "isActive": true,
          "createdAt": "2024-08-14T12:00:00.000Z",
          "updatedAt": "2024-08-14T12:00:00.000Z"
        }
      ]
    }
  }
}
```

### **2. Get Service Lines by Facility Type ID**

```graphql
query GetServiceLinesByFacilityType($input: GetServiceLinesByFacilityTypeInput!) {
  getServiceLinesByFacilityType(input: $input) {
    status
    message
    statusCode
    data {
      _id
      id
      name
      description
      isActive
      createdAt
      updatedAt
    }
    error
  }
}
```

**Variables:**
```json
{
  "input": {
    "facilityTypeId": "66bc123456789abcdef12345"
  }
}
```

**Sample Response:**
```json
{
  "data": {
    "getServiceLinesByFacilityType": {
      "status": "success",
      "message": "Found 3 service lines for facility type",
      "statusCode": 200,
      "data": [
        {
          "_id": "66bc789012345abcdef67890",
          "id": "66bc789012345abcdef67890",
          "name": "Emergency",
          "description": "Emergency medical services",
          "isActive": true,
          "createdAt": "2024-08-14T12:00:00.000Z",
          "updatedAt": "2024-08-14T12:00:00.000Z"
        },
        {
          "_id": "66bc789012345abcdef67891",
          "id": "66bc789012345abcdef67891",
          "name": "Pediatric",
          "description": "Pediatric care services",
          "isActive": true,
          "createdAt": "2024-08-14T12:00:00.000Z",
          "updatedAt": "2024-08-14T12:00:00.000Z"
        }
      ],
      "error": null
    }
  }
}
```

---

## 🔄 **How the Service Lines API Works**

1. **Input Validation**: Validates the facility type ID format
2. **Facility Type Check**: Verifies the facility type exists
3. **Find Facility Services**: Queries `facilityservice` table for services linked to this facility type
4. **Extract Service IDs**: Gets all service line IDs from the facility services
5. **Filter Service Lines**: Queries `serviceline` table using the extracted IDs
6. **Return Results**: Returns the filtered service lines with both `_id` and `id` fields

---

## 📊 **Database Flow**

```
Input: facilityTypeId
    ↓
facilityservice table (facility_id = facilityTypeId)
    ↓
Extract: service_id values
    ↓
serviceline table (_id IN extracted service_ids)
    ↓
Output: Filtered service lines
```

---

## ⚠️ **Error Handling**

### **Invalid Facility Type ID**
```json
{
  "status": "error",
  "message": "Invalid facility type ID",
  "statusCode": 400,
  "error": "INVALID_FACILITY_TYPE_ID"
}
```

### **Facility Type Not Found**
```json
{
  "status": "error",
  "message": "Facility type not found",
  "statusCode": 404,
  "error": "FACILITY_TYPE_NOT_FOUND"
}
```

### **No Service Lines Found**
```json
{
  "status": "success",
  "message": "No service lines found for this facility type",
  "statusCode": 200,
  "data": []
}
```

---

## 🧪 **Testing Steps**

1. **Get Facility Types**: Use `getAllFacilityTypes` to get a facility type ID
2. **Copy the ID**: Use either `_id` or `id` field value
3. **Query Service Lines**: Use `getServiceLinesByFacilityType` with the copied ID
4. **Verify Results**: Check that returned service lines are correctly associated

---

## 🎉 **Features**

- ✅ **Complete data flow** from facility type to service lines
- ✅ **Comprehensive error handling**
- ✅ **Both `_id` and `id` fields** for compatibility
- ✅ **Sorted results** (service lines sorted by name)
- ✅ **Active records only** (filters out inactive records)
- ✅ **Detailed response messages**

Both APIs are now ready for use in GraphQL Playground at `http://localhost:4001/graphql`!
