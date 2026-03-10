namespace EnergySaver.DTO
{
    public class LinesDto
    {
        public int LineId { get; set; }
        public int MeterCount { get; set; }
        public decimal PeakReading { get; set; }
        public decimal TotalConsumption { get; set; }
    }
}
