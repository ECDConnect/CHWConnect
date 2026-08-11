import { CmsVisitDataInputModelInput, InputMaybe } from '@ecdlink/graphql';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import localForage from 'localforage';
import { ThunkStateStatus } from '../types';
import { setFulfilledThunkActionStatus, setThunkActionStatus } from '../utils';
import {
  getHealthPromotion,
  getMoreInformation,
  getVisitVideos,
  getInfographics,
  getDangerSigns,
  getPreviousVisitInformationForMother,
  getPreviousVisitInformationForInfant,
  addVisitFormData,
  addVisitForMomFormData,
  getMotherSummaryByPriority,
  getInfantSummaryByPriority,
} from './visit.actions';
import { CompletedVisitsForVisitId, VisitState } from './visit.types';

const initialState: VisitState & ThunkStateStatus = {
  visitFormData: [],
  visitFormDataForMother: [],
};

const handleAddCompletedVisitsByVisitId = (
  state: VisitState & ThunkStateStatus,
  action: PayloadAction<CompletedVisitsForVisitId>
) => {
  return typeof state.completedVisitsForVisitId?.[0] === 'string'
    ? state.completedVisitsForVisitId?.map((item) => {
        if (item.visitId === action.payload.visitId) {
          const uniqueVisits = [
            ...new Set([...item.visits, ...action.payload.visits]),
          ];
          return {
            ...item,
            visits: uniqueVisits,
          };
        }
        return item;
      })
    : [action.payload];
};

const handleAddMomCompletedVisitsByVisitId = (
  state: VisitState & ThunkStateStatus,
  action: PayloadAction<CompletedVisitsForVisitId>
) => {
  return typeof state.momcompletedVisitsForVisitId?.[0] === 'string'
    ? state.momcompletedVisitsForVisitId?.map((item) => {
        if (item.visitId === action.payload.visitId) {
          const uniqueVisits = [
            ...new Set([...item.visits, ...action.payload.visits]),
          ];
          return {
            ...item,
            visits: uniqueVisits,
          };
        }
        return item;
      })
    : [action.payload];
};

const removeVisitFormDataById = (
  state: VisitState & ThunkStateStatus,
  infantId: InputMaybe<string> | undefined,
  visitId: InputMaybe<string> | undefined
) => {
  state.visitFormData = state.visitFormData?.filter(
    (item: CmsVisitDataInputModelInput) =>
      item.infantId !== infantId && item.visitId !== visitId
  );
};

const visitSlice = createSlice({
  name: 'visit',
  initialState,
  reducers: {
    addVisitFormData: (
      state,
      action: PayloadAction<CmsVisitDataInputModelInput>
    ) => {
      if (state.visitFormData) {
        const formDataCopy = [...state.visitFormData];
        formDataCopy.push(action.payload);
        state.visitFormData = formDataCopy;
      }
    },
    // addVisitFormDataForMother: (
    //   state,
    //   action: PayloadAction<CmsVisitDataInputModelInput>
    // ) => {
    //   if (state.visitFormDataForMother) {
    //     const formDataCopy = [...state.visitFormDataForMother];
    //     formDataCopy.push(action.payload);
    //     state.visitFormDataForMother = formDataCopy;
    //   }
    // },
    addCompletedVisitsByVisitId: (
      state,
      action: PayloadAction<CompletedVisitsForVisitId>
    ) => {
      state.completedVisitsForVisitId = handleAddCompletedVisitsByVisitId(
        state,
        action
      );
    },
    addMomCompletedVisitsByVisitId: (
      state,
      action: PayloadAction<CompletedVisitsForVisitId>
    ) => {
      state.momcompletedVisitsForVisitId = handleAddMomCompletedVisitsByVisitId(
        state,
        action
      );
    },

    clearVisitFormData: (state) => {
      state.visitFormData = [];
    },
    clearVisitFormDataById: (
      state,
      action: PayloadAction<CmsVisitDataInputModelInput>
    ) => {
      removeVisitFormDataById(
        state,
        action.payload.infantId,
        action.payload.visitId
      );
    },
  },
  extraReducers: (builder) => {
    setThunkActionStatus(builder, addVisitFormData);
    setThunkActionStatus(builder, addVisitForMomFormData);
    setThunkActionStatus(builder, getHealthPromotion);
    setThunkActionStatus(builder, getMoreInformation);
    setThunkActionStatus(builder, getVisitVideos);
    setThunkActionStatus(builder, getMotherSummaryByPriority);
    setThunkActionStatus(builder, getInfantSummaryByPriority);
    setThunkActionStatus(builder, getPreviousVisitInformationForMother);
    builder.addCase(addVisitFormData.fulfilled, (state, action) => {
      setFulfilledThunkActionStatus(state, action);
      // Remove infant data from visitFormData
      const infantId = action.meta?.arg?.infantId;
      const visitId = action.meta?.arg?.visitId;

      if (infantId && visitId) {
        removeVisitFormDataById(state, infantId, visitId);
      }
    });
    builder.addCase(getHealthPromotion.fulfilled, (state, action) => {
      setFulfilledThunkActionStatus(state, action);
      const updatedDataIndex = state.healthPromotion?.findIndex(
        (item) => item?.id === action.payload.id
      );

      if (
        updatedDataIndex !== undefined &&
        updatedDataIndex !== -1 &&
        !!state.healthPromotion
      ) {
        state.healthPromotion[updatedDataIndex] = action.payload;
        return;
      }

      state.healthPromotion = state.healthPromotion?.length
        ? [...state.healthPromotion, ...[action.payload]]
        : [action.payload];
    });
    builder.addCase(getInfographics.fulfilled, (state, action) => {
      setFulfilledThunkActionStatus(state, action);
      const updatedDataIndex = state.infographics?.findIndex(
        (item) => item?.id === action.payload.id
      );

      if (
        updatedDataIndex !== undefined &&
        updatedDataIndex !== -1 &&
        !!state.infographics
      ) {
        state.infographics[updatedDataIndex] = action.payload;
        return;
      }

      state.infographics = state.infographics?.length
        ? [...state.infographics, ...[action.payload]]
        : [action.payload];
    });
    builder.addCase(getDangerSigns.fulfilled, (state, action) => {
      setFulfilledThunkActionStatus(state, action);
      const updatedDataIndex = state.dangerSigns?.findIndex(
        (item) => item?.id === action.payload.id
      );

      if (
        updatedDataIndex !== undefined &&
        updatedDataIndex !== -1 &&
        !!state.dangerSigns
      ) {
        state.dangerSigns[updatedDataIndex] = action.payload;
        return;
      }

      state.dangerSigns = state.dangerSigns?.length
        ? [...state.dangerSigns, ...[action.payload]]
        : [action.payload];
    });
    builder.addCase(getMoreInformation.fulfilled, (state, action) => {
      setFulfilledThunkActionStatus(state, action);
      const updatedDataIndex = state.moreInformation?.findIndex(
        (item) =>
          item?.visit === action.payload?.visit &&
          item?.type === action.payload?.type
      );

      if (
        updatedDataIndex !== undefined &&
        updatedDataIndex !== -1 &&
        !!state.moreInformation &&
        action.payload !== undefined
      ) {
        state.moreInformation[updatedDataIndex] = action.payload;
        return;
      }

      state.moreInformation = (
        state.moreInformation?.length
          ? [...state.moreInformation, ...[action.payload]]
          : [action.payload]
      ).filter((info) => !!info); // Filter out undefined/null values
    });
    builder.addCase(
      getPreviousVisitInformationForInfant.fulfilled,
      (state, action) => {
        state.previousVisitInformationForInfant = action.payload;
      }
    );
    builder.addCase(getVisitVideos.fulfilled, (state, action) => {
      state.visitVideos = !!state.visitVideos?.length
        ? [...new Set([...state.visitVideos, ...action.payload])]
        : action.payload;

      setFulfilledThunkActionStatus(state, action);
    });
    builder.addCase(
      getPreviousVisitInformationForMother.fulfilled,
      (state, action) => {
        state.previousVisitInformationForMother = action.payload;

        setFulfilledThunkActionStatus(state, action);
      }
    );
    builder.addCase(getMotherSummaryByPriority.fulfilled, (state, action) => {
      state.motherSummaryByPriority = action.payload;
      setFulfilledThunkActionStatus(state, action);
    });
    builder.addCase(getInfantSummaryByPriority.fulfilled, (state, action) => {
      state.infantSummaryByPriority = action.payload;
      setFulfilledThunkActionStatus(state, action);
    });
  },
});

const { reducer: visitReducer, actions: visitActions } = visitSlice;

const visitPersistConfig = {
  key: 'visit',
  storage: localForage,
  blacklist: [],
};

export { visitPersistConfig, visitReducer, visitActions };
