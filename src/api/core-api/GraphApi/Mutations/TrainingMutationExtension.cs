using ECDLink.Core.Services.Interfaces;
using HotChocolate;
using HotChocolate.Types;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class TrainingMutationExtension
    {
        public TrainingMutationExtension()
        {
        }

        // public async Task<bool> SyncCompletedTrainingCourses(
        //   [Service] ITrainingService trainingService)
        // {
        //     await trainingService.SyncCompletedCourses();
        //     return true;
        // }
    }
}
