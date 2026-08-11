namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Input
{
    public class UpdateHealthCareWorkerTabsInputModel
    {
        public bool? ClickedVisitTab { get; set; }
        public bool? ClickedProgressTab { get; set; }
        public bool? ClickedReferralsTab { get; set; }
        public bool? ClickedContactTab { get; set; }
        public bool? ClickedDashboardClientsTab { get; set; }
        public bool? ClickedDashboardClientsTabB { get; set; }
        public bool? ClickedDashboardVisitsTab { get; set; }
        public bool? ClickedDashboardHighlightsTab { get; set; }
    }
}
