# Mapping API Usage Examples

## Overview

The Mapping API allows you to create mappings between facility types and service lines using their names instead of IDs. This is exactly what you requested!

## GraphQL Mutation

### Create Mappings

```graphql
mutation CreateMappings($input: CreateMappingInput!) {
  createMappings(input: $input) {
    status
    message
    statusCode
    data {
      facilityTypeId
      serviceLineId
      facilityTypeName
      serviceLineName
    }
    error
  }
}
```

### Variables Example

```json
{
  "input": {
    "facilityType": "hospital",
    "services": ["gyn", "obes", "cardiology", "emergency"]
  }
}
```

### Expected Response

```json
{
  "data": {
    "createMappings": {
      "status": "success",
      "message": "Successfully created 4 new mappings",
      "statusCode": 200,
      "data": [
        {
          "facilityTypeId": "2dff4...",
          "serviceLineId": "bh345...",
          "facilityTypeName": "hospital",
          "serviceLineName": "gyn"
        },
        {
          "facilityTypeId": "2dff4...",
          "serviceLineId": "ui4546...",
          "facilityTypeName": "hospital",
          "serviceLineName": "obes"
        },
        {
          "facilityTypeId": "2dff4...",
          "serviceLineId": "kli9876...",
          "facilityTypeName": "hospital",
          "serviceLineName": "cardiology"
        },
        {
          "facilityTypeId": "2dff4...",
          "serviceLineId": "abc123...",
          "facilityTypeName": "hospital",
          "serviceLineName": "emergency"
        }
      ],
      "error": null
    }
  }
}
```

## GraphQL Query

### Get All Mappings

```graphql
query GetAllMappings {
  getAllMappings {
    status
    message
    statusCode
    data {
      facilityTypeId
      serviceLineId
      facilityTypeName
      serviceLineName
    }
    error
  }
}
```

## How It Works

1. **Input**: You provide a facility type name (e.g., "hospital") and an array of service names (e.g., ["gyn", "obes"])

2. **Processing**: 
   - The API finds the facility type by name (case-insensitive)
   - It finds all matching service lines by names (case-insensitive)
   - It creates mappings between the facility type ID and each service line ID

3. **Output**: Returns an array of mapping objects with both IDs and names for reference

4. **Duplicate Handling**: If a mapping already exists, it won't create a duplicate but will still include it in the response

5. **Error Handling**: 
   - If facility type is not found, returns an error
   - If some services are not found, it creates mappings for the found ones and warns about missing services
   - If no services are found, returns an error

## Features

- ✅ Case-insensitive name matching
- ✅ Bulk creation of mappings
- ✅ Duplicate prevention
- ✅ Partial success handling (some services not found)
- ✅ Comprehensive error messages
- ✅ Returns both IDs and names for easy reference

## Testing the API

You can test this API using:
1. GraphQL Playground (usually at `http://localhost:3000/graphql`)
2. Any GraphQL client
3. Frontend applications

Make sure you have some facility types and service lines created first!
