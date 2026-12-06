using Hl7.Fhir.Model;
using Hl7.Fhir.Rest;
using Hl7.Fhir.Serialization;
using Microsoft.Identity.Client;
using System.Net.Http.Headers;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.FHIR;
using Hl7.Fhir.ElementModel.Types;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.VisualBasic;
using Microsoft.Extensions.Azure;
using Hl7.Fhir.Utility;
using WoundcarePriorAuth.Data.ViewModels.Order;



namespace WoundcarePriorAuth.Business.Engine
{
    public class FHIRService
    {
        private readonly string _tenantId;
        private readonly string _clientId;
        private readonly string _clientSecret;
        private readonly HttpClient _httpClient;
        private readonly string _fhirBaseUrl;
        private string _domain = "http://msc-woundcare/";

        public class PatientDataBundle
        {
            public Hl7.Fhir.Model.Patient? Patient { get; set; }
            public Encounter Encounters { get; set; } = new();
            public Condition Conditions { get; set; } = new();
            public Procedure Procedures { get; set; } = new();
            public Observation Observations { get; set; } = new();
            public ServiceRequest ServiceRequests { get; set; } = new();
            public ChargeItem ChrgeItems { get; set; } = new();
            public Coverage SecondaryInsurance { get; set; } = new();
            public Coverage PrimaryInsurance { get; set; } = new();
        }

        public FHIRService(string tenantId, string clientId, string clientSecret, string baseUrl)
        {
            _tenantId = tenantId;
            _clientId = clientId;
            _clientSecret = clientSecret;
            _fhirBaseUrl = baseUrl;
            _httpClient = new HttpClient();

            _httpClient.DefaultRequestHeaders.Accept.Add(
                new MediaTypeWithQualityHeaderValue("application/fhir+json"));
        }

        public async Task<string> GetFhirAccessToken()
        {
            // Azure AD Authority
            string authority = $"https://login.microsoftonline.com/{_tenantId}";

            // Scope required by Azure Health Data Services FHIR
            string[] scopes = new string[]
            {
                $"{_fhirBaseUrl}/.default"
            };

            // Create app client
            var app = ConfidentialClientApplicationBuilder.Create(_clientId)
                        .WithClientSecret(_clientSecret)
                        .WithAuthority(authority)
                        .Build();

            // Request token
            var result = await app.AcquireTokenForClient(scopes).ExecuteAsync();

            if (result == null || string.IsNullOrEmpty(result.AccessToken))
                throw new InvalidOperationException("Failed to retrieve FHIR access token");

            return result.AccessToken;
        }

        public async Task<string> GetFhirOboTokenAsync(string userJwtToken)
        {
            try
            {
                // Pending to implement on behalf of token
                string authority = $"https://login.microsoftonline.com/{_tenantId}/v2.0";
                string[] scopes = { "api://1dcbb4cd-c518-46bf-8018-991e878d07a2/.default" };
                //string[] scopes = { "https://healthdataservicedev-mscwoundcaredevfhir.fhir.azurehealthcareapis.com/.default" };

                var app = ConfidentialClientApplicationBuilder.Create(_clientId)
                            .WithClientSecret(_clientSecret)
                            .WithAuthority(authority)
                            .Build();


                // Wrap the incoming user token
                var userAssertion = new UserAssertion(userJwtToken);

                // Exchange token using OBO flow
                var result = await app.AcquireTokenOnBehalfOf(scopes, userAssertion)
                                      .ExecuteAsync();

                return result.AccessToken;
            }
            catch (Exception e)
            {
                throw e;
            }

        }

        public async Task<Resource> CreateOrganization(WoundcarePriorAuth.Data.DBModels.Organization orgObj)
        {
            string token = await GetFhirAccessToken();
            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

            // Build Organization resource
            var org = new Hl7.Fhir.Model.Organization
            {
                Name = orgObj.OrgName,
                Active = true,
                Identifier = new List<Identifier>
                {
                    new Identifier($"{_domain}org-id", orgObj.OrgName.Substring(0,3)+"_"+orgObj.Id.ToString())
                },
                Contact = new List<Hl7.Fhir.Model.Organization.ContactComponent>
                {
                    new Hl7.Fhir.Model.Organization.ContactComponent
                    {
                        Address = new Address
                        {
                            Line = new List<string> { orgObj.BillingAddress },
                            City = orgObj.City,
                            State = orgObj.State?.Name ?? "",
                            PostalCode = orgObj.Zipcode,
                            Country = "USA"
                        },
                        Telecom = new List<ContactPoint>
                        {
                            new ContactPoint(ContactPoint.ContactPointSystem.Phone, ContactPoint.ContactPointUse.Work, orgObj.OrgPhoneNo??""),
                            new ContactPoint(ContactPoint.ContactPointSystem.Email, ContactPoint.ContactPointUse.Work, orgObj.OrgEmail??""),
                            new ContactPoint(ContactPoint.ContactPointSystem.Phone,ContactPoint.ContactPointUse.Work,orgObj.ContactPhoneNo??""),
                            new ContactPoint(ContactPoint.ContactPointSystem.Email,ContactPoint.ContactPointUse.Work,orgObj.ContactEmail??""),
                        },
                        Name = new HumanName { Text = orgObj.ContactName }
                    }
                },
            };

            // Serialize to JSON
            var fhirJson = new FhirJsonSerializer();
            string jsonBody = fhirJson.SerializeToString(org);

            var content = new StringContent(jsonBody, System.Text.Encoding.UTF8, "application/fhir+json");

            // POST to FHIR
            var response = await _httpClient.PostAsync($"{_fhirBaseUrl}/Organization", content);

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception($"FHIR error: {response.StatusCode} - {await response.Content.ReadAsStringAsync()}");
            }

            string responseJson = await response.Content.ReadAsStringAsync();

            var settings = new DeserializerSettings
            {
                AcceptUnknownMembers = true,
                AllowUnrecognizedEnums = true
            };
            var deserializer = new FhirJsonDeserializer(settings);
            return deserializer.Deserialize<Hl7.Fhir.Model.Organization>(responseJson);
        }

        public async Task<Resource> CreateLocation(Facility facilityObj, string orgFHIRId)
        {
            // 1️⃣ Get access token
            string token = await GetFhirAccessToken();

            // 2️⃣ Set Authorization header
            _httpClient.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", token);

            // 3️⃣ Build Location resource
            var location = new Location
            {
                Name = facilityObj.Name,
                Status = Location.LocationStatus.Active,
                Mode = Location.LocationMode.Instance,

                Identifier = new List<Identifier>
                {
                    new Identifier($"{_domain}/location-id/LOC",facilityObj.Name.Substring(0,3)+"_"+facilityObj.Id)
                },
                Address = new Address
                {
                    Line = new List<string> { facilityObj.Address },
                    City = facilityObj.City,
                    State = facilityObj.State?.Name,
                    PostalCode = facilityObj.Zipcode,
                    Country = "USA"
                },
                Extension = new List<Extension>
                {
                    // Phone (facility general)
                    new Extension(
                        $"{_domain}Location/contactpoint-phone",
                        new ContactPoint(ContactPoint.ContactPointSystem.Phone, ContactPoint.ContactPointUse.Work, facilityObj.FacilityPhoneNo ?? "")
                    ),
                    // Email (facility general)
                    new Extension(
                        $"{_domain}Location/contactpoint-email",
                        new ContactPoint(ContactPoint.ContactPointSystem.Email, ContactPoint.ContactPointUse.Work, facilityObj.FacilityEmail ?? "")
                    ),
                    // Contact person phone
                    new Extension(
                        $"{_domain}Location/contactpoint-phone",
                        new ContactPoint(ContactPoint.ContactPointSystem.Phone, ContactPoint.ContactPointUse.Work, facilityObj.FacilityContactPhoneNo ?? "")
                    ),
                    // Contact person email
                    new Extension(
                        $"{_domain}Location/contactpoint-email",
                        new ContactPoint(ContactPoint.ContactPointSystem.Email, ContactPoint.ContactPointUse.Work, facilityObj.FacilityContactEmail ?? "")
                    ),
                    // Contact person name (optional)
                    new Extension(
                        $"{_domain}Location/location-contactName",
                        new FhirString(facilityObj.FacilityContactName ?? "")
                    )
                },
                ManagingOrganization = new ResourceReference
                {
                    Reference = $"Organization/{orgFHIRId}"
                },
                Type = {
                    new CodeableConcept(
                    $"{_domain}/CodeSystem/location-physical-type",
                    "WND",
                    "Wound Facility",
                    null
                    )
                }
            };

            // 4️⃣ Serialize to JSON
            var serializer = new FhirJsonSerializer();
            string jsonBody = serializer.SerializeToString(location);

            var content = new StringContent(jsonBody, System.Text.Encoding.UTF8, "application/fhir+json");

            // 5️⃣ POST to FHIR
            var response = await _httpClient.PostAsync($"{_fhirBaseUrl}/Location", content);

            if (!response.IsSuccessStatusCode)
            {
                string error = await response.Content.ReadAsStringAsync();
                throw new Exception($"FHIR error: {response.StatusCode} - {error}");
            }

            // 6️⃣ Parse FHIR response
            string responseJson = await response.Content.ReadAsStringAsync();
            var settings = new DeserializerSettings
            {
                AcceptUnknownMembers = true,
                AllowUnrecognizedEnums = true
            };
            var deserializer = new FhirJsonDeserializer(settings);
            return deserializer.Deserialize<Hl7.Fhir.Model.Location>(responseJson);
        }

        public async Task<Resource> CreateCoverage(string patientId, string payerOrganizationId, Data.ViewModels.Insurance.InsuranceVM obj, string insuranceType)
        {
            // 1️⃣ Get access token
            string token = await GetFhirAccessToken();

            _httpClient.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", token);

            var coverage = new Coverage
            {
                Status = FinancialResourceStatusCodes.Active,
                Type = new CodeableConcept(
                    $"{_domain}CodeSystem/v3-ActCode",
                    obj.planType.ToLower() == "ffs" ? "pay" : obj.planType.ToLower() == "epo" ? "pay" : obj.planType == "medicare_advantage" ? "pay" : "pay",
                    obj.planType
                )
                { Text = insuranceType },

                // Subscriber (person who holds the policy)
                Subscriber = new ResourceReference($"Patient/{patientId}"),

                // Beneficiary (usually same as subscriber)
                Beneficiary = new ResourceReference($"Patient/{patientId}"),
                Payor = new List<ResourceReference>
                {
                    new ResourceReference($"Organization/{payerOrganizationId}")
                },
                NetworkElement = new FhirString(obj.subscriber),
                // Policy number & group info
                Identifier = new List<Identifier>
                {
                    new Identifier($"{_domain}coverage", obj.insuranceId.ToString()),
                    new Identifier($"{_domain}name", obj.insuranceText),
                    new Identifier($"{_domain}member-id",obj.memberId),
                    new Identifier($"{_domain}payerPhone",obj.payerPhone),
                    new Identifier($"{_domain}planType",obj.planType),
                    new Identifier($"{_domain}physicianStatus",obj.physicianStatus),
                    new Identifier($"{_domain}secondaryInsurance",obj.hasSecondaryInsurance.ToString())
                },
                Extension = new List<Extension>
                {
                    new Extension(
                        $"{_domain}subscriberVal",
                        new FhirString(obj.subscriber?? "")
                    ),
                    new Extension(
                        $"{_domain}subscriberName",
                        new FhirString(obj.subscriberName?? "")
                    ),
                    new Extension(
                        $"{_domain}subscriberPhone",
                        new FhirString(obj.subscriberPhone?? "")
                    ),
                    new Extension(
                        $"{_domain}relationToPatient",
                        new FhirString(obj.relationshipToPatient?? "")
                    )
                },
            };

            // 4️⃣ Serialize to JSON
            var serializer = new FhirJsonSerializer();
            string jsonBody = serializer.SerializeToString(coverage);

            var content = new StringContent(jsonBody, System.Text.Encoding.UTF8, "application/fhir+json");

            // 5️⃣ POST to FHIR
            var response = await _httpClient.PostAsync($"{_fhirBaseUrl}/Coverage", content);

            if (!response.IsSuccessStatusCode)
            {
                string error = await response.Content.ReadAsStringAsync();
                throw new Exception($"FHIR error: {response.StatusCode} - {error}");
            }

            // 6️⃣ Parse FHIR Response
            string responseJson = await response.Content.ReadAsStringAsync();
            //return parser.Parse<Hl7.Fhir.Model.Coverage>(responseJson);

            var settings = new DeserializerSettings
            {
                AcceptUnknownMembers = true,
                AllowUnrecognizedEnums = true
            };
            var deserializer = new FhirJsonDeserializer(settings);
            return deserializer.Deserialize<Hl7.Fhir.Model.Coverage>(responseJson);
        }

        public async Task<Practitioner> CreatePractitionerAsync(Provider obj)
        {
            try
            {
                string token = await GetFhirAccessToken();

                // Build HttpClient and attach headers
                var client = BuildFhirClient(_fhirBaseUrl, token);

                // Build Practitioner
                var practitioner = new Practitioner
                {
                    Active = true,
                    Name = new List<HumanName>
                    {
                        new HumanName { Family = obj.LastName, Given = new[] { obj.FirstName }, Prefix = new[] { obj.Title } }
                    },
                    Telecom = new List<ContactPoint>
                    {
                        new ContactPoint(ContactPoint.ContactPointSystem.Phone, null, obj.Phone??""),
                        new ContactPoint(ContactPoint.ContactPointSystem.Email, null, obj.Email??"")
                    },
                    Address = new List<Address>
                    {
                        new Address
                        {
                            Use = Address.AddressUse.Work,
                            Type = Address.AddressType.Both,
                            Line = new List<string> { obj.ShippingAddress??"" },
                            Country = "USA"
                        }
                    },
                    Identifier = new List<Identifier>
                    {
                        new Identifier($"{_domain}sid/us-npi", obj.PhysicianNPI)   // NPI
                        {
                            Type = new CodeableConcept($"{_domain}CodeSystem/v2-0203", "PRN")
                        },
                    },
                };

                Practitioner created = await client.CreateAsync(practitioner);
                return created;
            }
            catch (FhirOperationException fhirEx)
            {
                var outcomeJson = fhirEx.Outcome != null
                    ? new FhirJsonSerializer().SerializeToString(fhirEx.Outcome)
                    : "No OperationOutcome returned";

                throw new InvalidOperationException(
                    $"FHIR server rejected Practitioner creation: {(int)fhirEx.Status} {fhirEx.Status}. " +
                    $"Message: {fhirEx.Message}. OperationOutcome: {outcomeJson}",
                    fhirEx);
            }
            catch (TaskCanceledException tEx) when (tEx.InnerException is TimeoutException)
            {
                throw new TimeoutException("FHIR server timed out while creating Practitioner", tEx);
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException("Unexpected error creating Practitioner", ex);
            }
        }

        public async Task<PractitionerRole> CreatePractitionerRoleAsync(string practitionerId, string organizationId)
        {
            string token = await GetFhirAccessToken();
            var client = BuildFhirClient(_fhirBaseUrl, token);

            var role = new PractitionerRole
            {
                Practitioner = new ResourceReference($"Practitioner/{practitionerId}"),
                Organization = new ResourceReference($"Organization/{organizationId}"),
                Active = true,
                Code = new List<CodeableConcept>
                {
                    new CodeableConcept($"{_domain}CodeSystem/provider-role", "doctor", "Doctor")
                },
                Specialty = new List<CodeableConcept>
                {
                    new CodeableConcept($"{_domain}sct", "408443003", "Wound management")
                },
            };
            return await client.CreateAsync(role);
        }

        public FhirClient BuildFhirClient(string fhirBaseUrl, string accessToken)
        {
            var httpClient = new HttpClient
            {
                BaseAddress = new Uri(fhirBaseUrl)
            };

            httpClient.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", accessToken);

            httpClient.DefaultRequestHeaders.Accept.Add(
                new MediaTypeWithQualityHeaderValue("application/fhir+json"));

            httpClient.DefaultRequestHeaders.Add("Prefer", "return=representation");

            var settings = new FhirClientSettings
            {
                PreferredFormat = ResourceFormat.Json
            };

            return new FhirClient(fhirBaseUrl, httpClient, settings);
        }

        public async Task<Hl7.Fhir.Model.Patient> CreatePatientAsync(OrderRequest obj)
        {
            string token = await GetFhirAccessToken();
            var client = BuildFhirClient(_fhirBaseUrl, token);
            try
            {
                var patient = new Hl7.Fhir.Model.Patient
                {
                    Active = true,
                    Name = new List<HumanName>
                    {
                        new HumanName
                        {
                            Family = obj.PatientLastName,
                            Given = new[] { obj.PatientFirstName }
                        }
                    },
                    BirthDate = obj.PatientDOB.ToString(ConstantHelper.DateTimeFormats[1]),
                    Gender = obj.PatientGender.ToLower() == "male" ? AdministrativeGender.Male : obj.PatientGender.ToLower() == "female" ? AdministrativeGender.Female : obj.PatientGender.ToLower() == "other" ? AdministrativeGender.Other : AdministrativeGender.Unknown,
                    Address = new List<Address>
                    {
                        new Address
                        {
                            Use = Address.AddressUse.Home,
                            Type = Address.AddressType.Both,
                            Line = new List<string> { obj.PatientAddress??"" },
                            Country = "USA"
                        }
                    },
                    Telecom = new List<ContactPoint>
                    {
                        new ContactPoint(ContactPoint.ContactPointSystem.Phone, null, obj.PatientPhone??""),
                        new ContactPoint(ContactPoint.ContactPointSystem.Email, null, obj.PatientEmail??"")
                    },
                    //Identifier = new List<Identifier>
                    //{
                    //    new Identifier($"{_domain}patient-id", obj.Id.ToString())
                    //}
                };

                return await client.CreateAsync(patient);
            }
            catch (FhirOperationException fhirEx)
            {
                var outcomeJson = fhirEx.Outcome != null
                    ? new FhirJsonSerializer().SerializeToString(fhirEx.Outcome)
                    : "No OperationOutcome returned";

                throw new InvalidOperationException(
                    $"FHIR server rejected Patient creation: {(int)fhirEx.Status} {fhirEx.Status}. " +
                    $"Message: {fhirEx.Message}. OperationOutcome: {outcomeJson}",
                    fhirEx);
            }
            catch (TaskCanceledException tEx) when (tEx.InnerException is TimeoutException)
            {
                throw new TimeoutException("FHIR server timed out while creating Patient", tEx);
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException("Unexpected error creating Patient", ex);
            }

        }

        public async Task<Encounter> CreateEncounterAsync(string patientId, string practitionerId, string organizationId, string locationId)
        {
            try
            {
                string token = await GetFhirAccessToken();
                var client = BuildFhirClient(_fhirBaseUrl, token);

                var encounter = new Encounter
                {
                    Status = Encounter.EncounterStatus.InProgress,
                    Class = new Coding
                    {
                        System = $"{_domain}v3-ActCode",
                        Code = "AMB",           // AMB = ambulatory/outpatient
                        Display = "ambulatory"
                    },
                    Subject = new ResourceReference($"Patient/{patientId}"),
                    ServiceProvider = new ResourceReference($"Organization/{organizationId}"),
                    Participant = new List<Encounter.ParticipantComponent>
                    {
                        new Encounter.ParticipantComponent
                        {
                            Type = new List<CodeableConcept>
                            {
                                new CodeableConcept($"{_domain}v3-ParticipationType", "ATND", "attender")
                            },
                            Period = new Period
                            {
                                Start = DateTimeOffset.UtcNow.ToString("o")
                            },
                            Individual = new ResourceReference
                            {
                                Reference = $"Practitioner/{practitionerId}",
                            }
                        }
                    },
                };

                return await client.CreateAsync(encounter);
            }
            catch (FhirOperationException fhirEx)
            {
                var outcomeJson = fhirEx.Outcome != null
                    ? new FhirJsonSerializer().SerializeToString(fhirEx.Outcome)
                    : "No OperationOutcome returned";

                throw new InvalidOperationException(
                    $"FHIR server rejected Encounter creation: {(int)fhirEx.Status} {fhirEx.Status}. " +
                    $"Message: {fhirEx.Message}. OperationOutcome: {outcomeJson}",
                    fhirEx);
            }
            catch (TaskCanceledException tEx) when (tEx.InnerException is TimeoutException)
            {
                throw new TimeoutException("FHIR server timed out while creating Encounter", tEx);
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException("Unexpected error creating Practitioner", ex);
            }

        }

        public async Task<Resource> CreateConditionAsync(string patientId, string encounterId, string primaryId, string primaryCode, string primaryDisplay, string secondaryId, string secondaryCode, string secondaryDisplay) //// ICD-10
        {
            var cond = new Condition
            {
                ClinicalStatus = new CodeableConcept($"{_domain}condition-clinical", "active"),
                VerificationStatus = new CodeableConcept($"{_domain}condition-ver-status", "confirmed"),

                Code = new CodeableConcept
                {
                    Coding = new List<Coding>
                    {
                        new Coding($"{_domain}primary/icd-10",primaryId,$"{primaryCode}-{primaryDisplay}"),
                        new Coding($"{_domain}secondary/icd-10",secondaryId,$"{secondaryCode}-{secondaryDisplay}")
                    }
                },
                Subject = new ResourceReference($"Patient/{patientId}"),
                Encounter = new ResourceReference($"Encounter/{encounterId}"),

                Onset = new FhirDateTime(System.DateTime.UtcNow)
            };

            return await PostFhirResourceAsync(cond, "Condition");
        }

        public async Task<Resource> CreateDeviceAsync(Product productObj, ProductSizeMapping obj, System.Decimal? productPrice, string? patientId = null)
        {
            string size;
            if (obj.Length > 0)
                size = $"{obj.Length} x {obj.Width} {obj.SizeUnit}";
            else if (obj.MMValue > 0)
                size = $"{obj.MMValue} {obj.SizeUnit}";
            else if (obj.DiscSize > 0)
                size = $"{obj.DiscSize} {obj.SizeUnit}";
            else
                size = string.Empty;

            var device = new Device
            {
                Status = Device.FHIRDeviceStatus.Active,
                Manufacturer = productObj.Manufacturer?.Name,

                DeviceName = new List<Device.DeviceNameComponent>
                {
                    new Device.DeviceNameComponent
                    {
                        Name = productObj.Name,
                        Type = DeviceNameType.UserFriendlyName
                    }
                },
                Property = new List<Device.PropertyComponent>
                {
                    new Device.PropertyComponent
                    {
                        Type = new CodeableConcept($"{_domain}ProductSize","size","size"),
                        ValueCode = new List<CodeableConcept>
                        {
                            new CodeableConcept
                            {
                                Text = size  // e.g., "10x10 cm"
                            }
                        }
                    },
                    new Device.PropertyComponent
                    {
                        Type = new CodeableConcept($"{_domain}ProductPrice", "price", "Price"),
                        ValueQuantity = new List<Hl7.Fhir.Model.Quantity>
                        {
                            new Hl7.Fhir.Model.Quantity
                            {
                                Value = (decimal)productPrice,
                                Unit = "USD",
                                System = $"{_domain}ProductPrice"
                            }
                        }
                    }
                },
                Identifier = new List<Identifier>
                {
                    new Identifier($"{_domain}device-size-id", obj.Id.ToString())
                }
            };

            return await PostFhirResourceAsync(device, "Device");
        }

        public async Task<Resource> CreateProcedureAsync(string patientId, string encounterId, string practitionerId, List<string> cptCode, List<string> additionalCptCode, string display, string deviceId, string productName)  //CPT Code
        {
            var proc = new Procedure
            {
                Status = EventStatus.Completed,
                Subject = new ResourceReference($"Patient/{patientId}"),
                Encounter = new ResourceReference($"Encounter/{encounterId}"),
                Performed = new Period
                {
                    Start = DateTimeOffset.UtcNow.ToString("o")
                },
                Performer = new List<Procedure.PerformerComponent>
                {
                    new Procedure.PerformerComponent
                    {
                        Actor = new ResourceReference($"Practitioner/{practitionerId}"),
                    }
                },
                UsedReference = new List<ResourceReference>  //Device reference
                {
                    new ResourceReference
                    {
                        Reference = $"Device/{deviceId}",
                        Display = productName
                    }
                }
            };
            proc.Code = new CodeableConcept();
            foreach (var item in cptCode)
            {
                proc.Code.Coding.Add(
                    new Coding
                    {
                        System = $"{_domain}cpt",
                        Code = item,
                        Display = "Main"
                    });
            }
            foreach (var item in additionalCptCode)
            {
                proc.Code.Coding.Add(
                    new Coding
                    {
                        System = $"{_domain}cpt",
                        Code = item,
                        Display = "Additional"
                    });
            }
            proc.Code.Text = "Wound";

            return await PostFhirResourceAsync(proc, "Procedure");
        }

        public async Task<Resource> CreateObservationAsync(OrderRequest orderObj, string patientId, string encounterId, string practitionerId)
        {
            var obs = new Observation
            {
                Status = ObservationStatus.Final,
                Code = new CodeableConcept($"{_domain}Order","Order",orderObj.Id.ToString()),
                Subject = new ResourceReference($"Patient/{patientId}"),
                Encounter = new ResourceReference($"Encounter/{encounterId}"),
                Performer = new List<ResourceReference>
                {
                    new ResourceReference($"Practitioner/{practitionerId}")
                },
                Effective = new FhirDateTime(System.DateTime.UtcNow),
                Component = new List<Observation.ComponentComponent>
                {
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}WoundDepth", "Wound depth",""),
                        Value = new Hl7.Fhir.Model.Quantity(string.IsNullOrEmpty(orderObj?.wound?.depth) ? 0 : decimal.Parse(orderObj.wound.depth), "cm", $"{_domain}WoundDepth")
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}WoundLength","Wound length",""),
                        Value=new Hl7.Fhir.Model.Quantity(string.IsNullOrEmpty(orderObj?.wound?.length) ? 0 : decimal.Parse(orderObj.wound.length),"cm", $"{_domain}WoundLength")
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}WoundWidth","Wound width",""),
                        Value=new Hl7.Fhir.Model.Quantity(string.IsNullOrEmpty(orderObj?.wound?.width) ? 0 : decimal.Parse(orderObj.wound.width),"cm",  $"{_domain}WoundWidth")
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}WoundArea","Area",""),
                        Value=new Hl7.Fhir.Model.Quantity(string.IsNullOrEmpty(orderObj ?.wound ?.area) ? 0 : decimal.Parse(orderObj.wound.area),"cm",  $"{_domain}WoundArea")
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}WoundType","Wound Type",orderObj.wound.type),
                        Value=new FhirString(orderObj.wound.woundTypeText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}BodyRegion","Body Region",orderObj.wound.bodyRegion),
                        Value=new FhirString(orderObj.wound.bodyRegionText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}RegionGroup","Region Group",orderObj.wound.regionGroup),
                        Value=new FhirString(orderObj.wound.regionGroup)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}Laterality","Laterality","",orderObj.wound.laterality),
                        Value=new FhirString(orderObj.wound.lateralityText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}Stage","Stage",orderObj.wound.stage),
                        Value=new FhirString(orderObj.wound.stageText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}Venous","Venous",orderObj.wound.venous),
                        Value=new FhirString(orderObj.wound.venousText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}ComplicationType","Complication Type",orderObj.wound.complicationType),
                        Value=new FhirString(orderObj.wound.complicationTypeText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}Mechanism","Mechanism",orderObj.wound.mechanism),
                        Value=new FhirString(orderObj.wound.mechanismText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}DiabetesType","Diabetes Type",orderObj.wound.diabetesType),
                        Value=new FhirString(orderObj.wound.diabetesTypeText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}EncounterType","Encounter Type",orderObj.wound.encounterType),
                        Value=new FhirString(orderObj.wound.encounterTypeText)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}WoundDuration","Wound Duration",""),
                        Value=new FhirString(orderObj.wound.woundDuration)
                    },
                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}DiagnosisDate", "Diagnosis Date"),
                        Value = !string.IsNullOrWhiteSpace(orderObj?.wound?.dateOfDiagnosis)
                            ? new FhirDateTime(orderObj.wound.dateOfDiagnosis)
                            : null
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}ConservativeStartDate", "Conservative Care Start Date"),
                        Value = !string.IsNullOrWhiteSpace(orderObj?.Therapy?.startDate)
                            ? new FhirDateTime(orderObj.Therapy.startDate)
                            : null
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}ConservativeEndDate", "Conservative Care End Date"),
                        Value = !string.IsNullOrWhiteSpace(orderObj?.Therapy?.endDate)
                            ? new FhirDateTime(orderObj.Therapy.endDate)
                            : null
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}PreviouslyUsedTherapiesConsent", "previously used therapies consent"),
                        Value = new FhirBoolean(orderObj?.Therapy?.confirmConservativeTherapy ?? false)
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}PreviouslyUsedTherapiesConsentNPWT", "Previously Used Therapies Consent NPWT"),
                        Value = new FhirBoolean(orderObj?.Therapy?.confirmNpwtTherapy ?? false)
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}PreviouslyUsedTherapiesConsentAdjuctive", "Previously Used Therapies Consent Adjunctive"),
                        Value = new FhirBoolean(orderObj?.Therapy?.confirmAdjunctiveTherapy ?? false)
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}FirstApplicationDate", "First Application Date"),
                        Value = !string.IsNullOrWhiteSpace(orderObj?.ApplicationHistory?.firstApplicationDate)
                            ? new FhirDateTime(orderObj.ApplicationHistory.firstApplicationDate)
                            : null
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}ApplicationNumber", "Application Number"),
                        Value = !string.IsNullOrWhiteSpace(orderObj?.ApplicationHistory?.applicationNumber)
                            ? new FhirString(orderObj.ApplicationHistory.applicationNumber)
                            : null
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}PlaceOfService", "Facility Place of Service"),
                        Value = !string.IsNullOrWhiteSpace(orderObj?.FacilityInfo?.placeOfService)
                            ? new FhirString(orderObj.FacilityInfo.placeOfService)
                            : null
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}FacilityConsentPatientUnderPostOp", "Facility Consent Patient under Post-Op"),
                        Value = new FhirBoolean(orderObj?.FacilityInfo?.postOpGlobalPeriod ?? false)
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}FacilityConsentMedicarePartB", "Facility Consent Medicare Part B"),
                        Value = new FhirBoolean(orderObj?.FacilityInfo?.medicarePartBAuthorized ?? false)
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}FacilityConsentMedicarePartA", "Facility Consent Patient under Medicare Part A"),
                        Value = new FhirBoolean(orderObj?.FacilityInfo?.medicarePartAStay ?? false)
                    },


                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}FacilityConsentFamilyConsent", "Facility Consent Family Consent"),
                        Value = new FhirBoolean(orderObj?.FacilityInfo?.hospiceFamilyConsent ?? false)
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}FacilityConsentClinicallyNecessary", "Facility Consent Clinically Necessary"),
                        Value = new FhirBoolean(orderObj?.FacilityInfo?.hospiceClinicallyNecessary ?? false)
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}PreviousSurgeryCPT", "Previous Surgery CPT"),
                        Value = !string.IsNullOrWhiteSpace(orderObj?.FacilityInfo?.previousSurgeryCpt)
                            ? new FhirString(orderObj.FacilityInfo.previousSurgeryCpt)
                            : null
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}PreviousSurgeryDate", "Previous Surgery Date"),
                        Value = !string.IsNullOrWhiteSpace(orderObj?.FacilityInfo?.previousSurgeryDate)
                            ? new FhirDateTime(orderObj.FacilityInfo.previousSurgeryDate)
                            : null
                    },

                    new Observation.ComponentComponent
                    {
                        Code = new CodeableConcept($"{_domain}MedicareDaysInFacility", "Medicare Days in Facility"),
                        Value = int.TryParse(orderObj?.FacilityInfo?.medicareDaysInFacility, out var days)
                            ? new Hl7.Fhir.Model.Integer(days)
                            : null
                    }
                }
            };
            return await PostFhirResourceAsync(obs, "Observation");
        }

        protected async Task<Resource> PostFhirResourceAsync(Resource resource, string resourceType)
        {
            string token = await GetFhirAccessToken();

            _httpClient.DefaultRequestHeaders.Clear();
            _httpClient.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", token);
            _httpClient.DefaultRequestHeaders.Accept.Clear();
            _httpClient.DefaultRequestHeaders.Accept.Add(
                new MediaTypeWithQualityHeaderValue("application/fhir+json"));

            var serializer = new FhirJsonSerializer();
            string jsonBody = serializer.SerializeToString(resource);

            var content = new StringContent(jsonBody, System.Text.Encoding.UTF8, "application/fhir+json");

            var response = await _httpClient.PostAsync($"{_fhirBaseUrl}/{resourceType}", content);

            string respJson = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception($"FHIR ERROR: {response.StatusCode}\n{respJson}");

            var settings = new DeserializerSettings
            {
                AcceptUnknownMembers = true,
                AllowUnrecognizedEnums = true
            };
            var deserializer = new FhirJsonDeserializer(settings);
            return deserializer.Deserialize<Resource>(respJson);
        }

        public async Task<Resource> CreateServiceRequestAsync(string patientId, string encounterId, string practitionerId, string locationId, string orderCode, string conditionId, string observationId, string procedureId, string primaryCoverageId, string secondaryCoverageId, string chargeItemId)
        {
            var req = new ServiceRequest
            {
                Status = RequestStatus.Active,
                Intent = RequestIntent.Order,
                //Code = new CodeableConcept("http://loinc.org", orderCode, orderDisplay),

                Subject = new ResourceReference($"Patient/{patientId}"),
                Encounter = new ResourceReference($"Encounter/{encounterId}"),

                Requester = new ResourceReference($"Practitioner/{practitionerId}"),

                LocationReference = new List<ResourceReference>
                {
                    //new ResourceReference { Reference = $"urn:uuid:{locationId}" }
                    new ResourceReference
                    {
                        Reference = locationId,         //Location Id
                        Display = ""                //DBLocationId
                    }
                },
                ReasonReference = new List<ResourceReference>
                {
                    new ResourceReference { Reference = conditionId, Display = "Condition" },     // e.g., "Condition/abc123"
                    new ResourceReference { Reference = observationId, Display = "Observation" },    // e.g., "Observation/wound-size"
                },
                Insurance = new List<ResourceReference>
                {
                    new ResourceReference { Reference = primaryCoverageId, Display = "Primary" },  //Coverage Id
                    new ResourceReference { Reference = secondaryCoverageId, Display = "Secondary" }
                },
                SupportingInfo = new List<ResourceReference>
                {
                   new ResourceReference { Reference = procedureId, Display = "Procedure" },
                   new ResourceReference { Reference = chargeItemId, Display = "ChargeItem"}
                },

                AuthoredOn = System.DateTime.UtcNow.ToString("o"), //System.DateTime.UtcNow.ToString(),
                Priority = RequestPriority.Routine
            };

            return await PostFhirResourceAsync(req, "ServiceRequest");
        }

        public async Task<Resource> CreateChargeItemAsync(OrderProductItem obj, string patientId, string encounterId, string practitionerId, string procedureId)
        {
            decimal ordQty = obj.Quantity; 
            decimal ordNetAmt = obj.NetAmt; 
            decimal? prodPrice = obj.Price;
            decimal? prodDiscPer = obj.DiscountPer;
            decimal? prodDiscAmt = obj.DiscountAmt;
            decimal? ordGrossAmt = obj.GrossAmt;

            var req = new ChargeItem
            {
                Status = ChargeItem.ChargeItemStatus.Billed,
                Code = new CodeableConcept($"{_domain}product", obj.Product?.ProductDescription),
                Subject = new ResourceReference
                {
                    Reference = patientId,  // link to Patient
                },
                Enterer = new ResourceReference
                {
                    Reference = practitionerId,
                },
                SupportingInformation = new List<ResourceReference>
                {
                    new ResourceReference { Reference = procedureId,Display="ProcedureReference" }
                },
                Quantity = new Hl7.Fhir.Model.Quantity(ordQty, "Number", "Quantity"),
                PriceOverride = new Money { Value = prodPrice, Currency = Money.Currencies.USD },
                Extension = new List<Extension>
                {
                    new Extension(
                        url: $"{_domain}chargeitem/netAmt",
                        value: new Money { Value = ordNetAmt, Currency = Money.Currencies.USD }
                    ),
                    new Extension(
                        url: $"{_domain}chargeitem/netAmt",
                        value: new Money { Value = ordNetAmt, Currency = Money.Currencies.USD }
                    ),
                    new Extension(
                        $"{_domain}chargeitem/DiscountPer",
                        new FhirString(prodDiscPer.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/DiscountAmt",
                        new FhirString(prodDiscAmt.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/GrossAmt",
                        new FhirString(ordGrossAmt.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/OrderProductItemGUID",
                        new FhirString(obj.UnqGUID.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/OrderId",
                        new FhirString(obj.OrderId.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/ProductId",
                        new FhirString(obj.ProductId.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/ProductSizeMappingId",
                        new FhirString(obj.ProductSizeMappingId.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/SizeDesc",
                        new FhirString(obj.SizeDesc.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/SizeUnit",
                        new FhirString(obj.SizeUnit.ToString())
                    ),
                    new Extension(
                        $"{_domain}chargeitem/Area",
                        new FhirString(obj.Area.ToString())
                    ),
                },
            };
            return await PostFhirResourceAsync(req, "ChargeItem");
        }

        public async Task<PatientDataBundle> GetServiceRequestByIdAsync(string serviceRequestId)
        {
            string token = await GetFhirAccessToken();
            var client = BuildFhirClient(_fhirBaseUrl, token);
            PatientDataBundle pb = new PatientDataBundle();

            if (serviceRequestId == null) return pb;

            // Direct read – this is the correct and standard way
            var serviceRequest = await client.ReadAsync<ServiceRequest>($"ServiceRequest/{serviceRequestId}");
            ServiceRequestLinks links = new ServiceRequestLinks();
            if (serviceRequest.Encounter?.Reference != null)
                links.EncounterId = GetIdFromReference(serviceRequest.Encounter.Reference);
            if (serviceRequest.Subject?.Reference != null)
                links.PatientId = GetIdFromReference(serviceRequest.Subject.Reference);

            if (serviceRequest.SupportingInfo != null)
            {
                foreach (var info in serviceRequest.SupportingInfo)
                {
                    if (info.Reference != null)
                    {
                        if (info.Display.ToLower() == "chargeitem")
                            links.ChargeItemId = GetIdFromReference(info.Reference);
                        else if (info.Display.ToLower() == "procedure")
                            links.ProcedureId = GetIdFromReference(info.Reference);
                    }
                }
            }
            if (serviceRequest.Insurance != null)
            {
                foreach (var info in serviceRequest.Insurance)
                {
                    if (info.Reference != null)
                    {
                        if (info.Display.ToLower() == "primary")
                            links.PrimaryInsuranceId = GetIdFromReference(info.Reference);
                        else if (info.Display.ToLower() == "secondary")
                            links.SecondaryInsuranceId = GetIdFromReference(info.Reference);
                    }
                }
            }
            if (serviceRequest.ReasonReference != null)
            {
                foreach (var info in serviceRequest.ReasonReference)
                {
                    if (info.Reference != null)
                    {
                        if (info.Display.ToLower() == "condition")
                            links.ConditionId = GetIdFromReference(info.Reference);
                        else if (info.Display.ToLower() == "observation")
                            links.ObservationId = GetIdFromReference(info.Reference);
                    }
                }
            }

            pb.ServiceRequests = serviceRequest;
            var fhirResource = await GetBatchBundleAsync(_fhirBaseUrl, token, links.EncounterId, links.PatientId, links.ObservationId,links.ProcedureId,links.ConditionId,links.PrimaryInsuranceId,links.SecondaryInsuranceId);
            foreach (var info in fhirResource.Entry)
            {
                if(info.Resource is Encounter er)
                {
                    pb.Encounters = er;
                }
                else if (info.Resource is Hl7.Fhir.Model.Patient pr)
                {
                    pb.Patient = pr;
                }
                else if (info.Resource is Observation or)
                {
                    pb.Observations = or;
                }
                else if (info.Resource is Procedure pro)
                {
                    pb.Procedures = pro;
                }
                else if (info.Resource is Condition co)
                {
                    pb.Conditions = co;
                }
                else if (info.Resource is Coverage cop)
                {
                    if(cop.Type.Text == "Primary")
                        pb.PrimaryInsurance = cop;
                    else if(cop.Type.Text == "Secondary")
                        pb.SecondaryInsurance = cop;
                }
            }
            return pb;
        }

        public async Task<Bundle> GetBatchBundleAsync(string fhirBaseUrl, string token, string encounterId, string patientId, string observationId, 
                                    string procedureId, string conditionId, string primaryInsuranceId,string secondaryInsuranceId)
        {
            var batchBundle = new Bundle
            {
                Type = Bundle.BundleType.Batch,
                Entry = new List<Bundle.EntryComponent>
                {
                    new()
                    {
                        Request = new Bundle.RequestComponent
                        {
                            Method = Bundle.HTTPVerb.GET,
                            Url = $"Encounter/{encounterId}"
                        }
                    },
                    new()
                    {
                        Request = new Bundle.RequestComponent
                        {
                            Method = Bundle.HTTPVerb.GET,
                            Url = $"Patient/{patientId}"
                        }
                    },
                    new()
                    {
                        Request = new Bundle.RequestComponent
                        {
                            Method = Bundle.HTTPVerb.GET,
                            Url = $"Observation/{observationId}"
                        }
                    },
                    new()
                    {
                        Request = new Bundle.RequestComponent
                        {
                            Method = Bundle.HTTPVerb.GET,
                            Url = $"Procedure/{procedureId}"
                        }
                    },
                    new()
                    {
                        Request = new Bundle.RequestComponent
                        {
                            Method = Bundle.HTTPVerb.GET,
                            Url = $"Condition/{conditionId}"
                        }
                    },
                    new()
                    {
                        Request = new Bundle.RequestComponent
                        {
                            Method = Bundle.HTTPVerb.GET,
                            Url = $"Coverage/{primaryInsuranceId}"
                        }
                    },
                    new()
                    {
                        Request = new Bundle.RequestComponent
                        {
                            Method = Bundle.HTTPVerb.GET,
                            Url = $"Coverage/{secondaryInsuranceId}"
                        }
                    }
                }
            };

            var serializer = new FhirJsonSerializer();
            string json = serializer.SerializeToString(batchBundle);

            var httpClient = new HttpClient();
            httpClient.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", token);

            var content = new StringContent(json, System.Text.Encoding.UTF8, "application/fhir+json");

            var response = await httpClient.PostAsync(fhirBaseUrl, content);
            response.EnsureSuccessStatusCode();

            string responseJson = await response.Content.ReadAsStringAsync();

            var settings = new DeserializerSettings
            {
                AcceptUnknownMembers = true,
                AllowUnrecognizedEnums = true
            };
            var deserializer = new FhirJsonDeserializer(settings);
            return deserializer.Deserialize<Bundle>(responseJson);
        }

        public async Task<T> GetResourceByIdAsync<T>(string resourceId, dynamic _client) where T : Resource, new()
        {
            if (string.IsNullOrWhiteSpace(resourceId))
                throw new ArgumentException("Resource ID cannot be null or empty", nameof(resourceId));

            if (_client == null)
            {
                string token = await GetFhirAccessToken();
                _client = BuildFhirClient(_fhirBaseUrl, token);
            }

            var resourceType = typeof(T).Name; // e.g., "Procedure", "Encounter"

            try
            {
                return await _client.ReadAsync<T>($"{resourceType}/{resourceId}");
            }
            catch (FhirOperationException ex) when (ex.Status == System.Net.HttpStatusCode.NotFound)
            {
                throw;
            }
            catch (Exception ex)
            {
                throw;
            }
        }

        private string GetIdFromReference(string reference)
        {
            if (string.IsNullOrEmpty(reference))
                return null;

            // Handle full URL or just "Procedure/123"
            var parts = reference.Split('/');
            return parts.Length >= 2 ? parts[^1] : reference;
        }

    }

}