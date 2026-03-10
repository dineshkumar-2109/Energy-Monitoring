namespace EnergySaver.DTO
{

    public class HomeSummaryDto
    {
        public decimal TotalConsumption { get; set; }
        public decimal DemandVariation { get; set; }
        public int ActiveMeters { get; set; }
    }


}
