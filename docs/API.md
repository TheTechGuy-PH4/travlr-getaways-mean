# REST API

All paths below begin with `/api`. Send JSON request bodies. Errors use `{"error":{"code":"...","message":"..."}}`, sometimes with invalid field names. Unexpected server details are not returned.

| Method and path | Who can use it | Result |
|---|---|---|
| `GET /trips?q=reef` | Anyone | Up to 100 trips matching a literal trip-name or resort search |
| `GET /trips/:tripCode` | Anyone | One trip; 404 when absent |
| `GET /images` | Anyone | Image choices supplied to the administrator editor |
| `POST /register` | Anyone, subject to limits | Creates a traveler; returns `{token,user}` with status 201 |
| `POST /login` | Valid account | Returns `{token,user}`; invalid credentials return 401 |
| `GET /me` | Signed-in account | Current database identity without credential fields |
| `POST /trips` | Administrator | Creates a trip; returns 201 and a Location header |
| `PUT /trips/:tripCode` | Administrator | Replaces editable trip fields while retaining the code |
| `DELETE /trips/:tripCode` | Administrator | Removes a trip; returns 204 |

Protected requests require `Authorization: Bearer <token>`. A missing or invalid session returns 401. A signed-in traveler receives 403 on writes. Duplicate codes or emails return 409. Input errors return 400. Login failures are limited to 10 per 15-minute window per IP; registration is limited to 5 attempts per hour per IP. Limits are process-local and reset when the server restarts.

## Trip body

```json
{
  "code": "REEF2027",
  "name": "Sample Reef",
  "length": "4 nights / 5 days",
  "start": "2027-06-15",
  "resort": "Sample Cove",
  "perPerson": "799.00",
  "image": "reef1.jpg",
  "description": "A fictional demonstration itinerary."
}
```

All fields are required; unknown fields are rejected. Codes contain 3–32 letters, digits, underscores or hyphens and are normalized to uppercase. Prices represent sample USD amounts, not payment instructions. Responses use ISO dates and canonical two-decimal price strings. PUT requires the same code as its URL. Image names must refer to files supplied with the app.

Registration accepts only `name`, `email`, and `password` (12–128 characters). A supplied `role` is rejected. There is no public administrator provisioning endpoint. See the root README for the local setup command.
