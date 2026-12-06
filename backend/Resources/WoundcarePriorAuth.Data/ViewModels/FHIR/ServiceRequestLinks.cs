using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WoundcarePriorAuth.Data.ViewModels.FHIR
{
    public class ServiceRequestLinks
    {
        public string EncounterId { get; set; }
        public string ProcedureId { get; set; }
        public string ChargeItemId { get; set; }
        public string PrimaryInsuranceId { get; set; }
        public string SecondaryInsuranceId { get; set; }
        public string ConditionId { get; set; }
        public string ObservationId { get; set; }
        public string PracticnerId { get; set; }
        public string PatientId { get; set; }
    }
}
