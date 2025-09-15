import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { useDispatch } from "react-redux";
import { FormResponse, PostJobListResponse } from "../Types/ComplainsFormType";
import { END_POINTS } from "./constants";
import { colorLog } from "./colorLog";
import { apiServices } from "../Adapter/Axios/axiosService";
import { errorTypes } from "../Types/types";
import { addComplainsFormList, addPostJobList, addUpcommingAssessment, setComplainsFormList, setPostJobList, setUpcommingAssessment } from "../Model/Notification/notificationSlice";
import { AssessmentResponse } from "../Types/NotificationType";
import { useAppSelector } from "../Adapter/Redux/Store/useAppSelector";
import { ToastMessage } from "../Adapter/Alert/ToastMessage";

export const useComplainsListGet = (accessToken: string, userId: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchComplainsList,
    isPending: isFetchingComplainsList,
  } = useMutation({
    mutationKey: [`${END_POINTS.AGENT_USER}${userId}/form`],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<FormResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
      };

      colorLog.green(queryParams);

      return await apiServices.getCall(
        `${END_POINTS.AGENT_USER}${userId}/form`,
        queryParams,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: FormResponse) => {
      colorLog.green(data?.data);

      if (data?.data?.pagination?.total_pages < currentPage.current) {
        return;
      }
      if (data?.data?.pagination?.page > 1) {
        dispatch(addComplainsFormList(data?.data)); // set into redux
      } else {
        dispatch(setComplainsFormList(data?.data)); // set into redux
      }
    },
    onError: (error: errorTypes) => {
      console.error('Upcoming appointment fetch failed', error);
    },
  });

  return { fetchComplainsList, isFetchingComplainsList, currentPage: currentPage.current, };
};

// for job post list
export const useJobPostListGet = (accessToken: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchJobPostList,
    isPending: isFetchingComplainsList,
  } = useMutation({
    mutationKey: [`${END_POINTS.JOB_LIST}`],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<PostJobListResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
      };

      colorLog.green(queryParams);

      return await apiServices.getCall(
        `${END_POINTS.JOB_LIST}`,
        queryParams,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: PostJobListResponse) => {
      colorLog.green(data?.data);

      if (data?.data?.pagination?.total_pages < currentPage.current) {
        return;
      }
      if (data?.data?.pagination?.page > 1) {
        dispatch(addPostJobList(data?.data)); // set into redux
      } else {
        dispatch(setPostJobList(data?.data)); // set into redux
      }
    },
    onError: (error: errorTypes) => {
      console.error('Post jobs fetch failed', error);
    },
  });

  return { fetchJobPostList, isFetchingComplainsList, currentPage: currentPage.current, };
};

// for job post apply
export const acceptPostJob = (accessToken: string) => {
  const {
    mutate: applyPostJob,
    isPending: isFetching,
  } = useMutation({
    mutationKey: [`${END_POINTS.JOB_APPLY}`],
    mutationFn: async ({ job_id }: { job_id: string; }): Promise<PostJobListResponse> => {

      return await apiServices.postCall(
        `${END_POINTS.JOB_APPLY}`,
        {
          job_id: job_id
        },
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: PostJobListResponse) => {
      colorLog.green(data?.data);
      ToastMessage.TOAST_LONG_BOTTOM(data?.message || 'Job Applied Successfully.');
    },
    onError: (error: errorTypes) => {
      console.error('Job Applied failed', error);
    },
  });

  return { applyPostJob, isFetching };
};

// for upcomming Assessment
export const useUpcomingAssessmentList = (accessToken: string) => {
  const dispatch = useDispatch();
  const upcomingAppointment = useAppSelector(
    (state) => state.NotificationSlice.UPCOMING_ASSESSMENT_LIST
  );

  const {
    mutate: fetchUpcomingAssessments,
    isPending: isFetchingAssessmentList,
  } = useMutation({
    mutationKey: [END_POINTS.GET_UPCOMING_ASSESSMENT],
    mutationFn: async (): Promise<AssessmentResponse> => {
      return await apiServices.getCall(
        `${END_POINTS.GET_UPCOMING_ASSESSMENT}`,
        { Authorization: `Bearer ${accessToken}` }
      );
    },
    onSuccess: (data: AssessmentResponse) => {
      console.log('data',data)
      dispatch(setUpcommingAssessment(data?.data));
    },
    onError: (error: errorTypes) => {
      console.error('Upcoming assessment fetch failed', error);
    },
  });

  return { fetchUpcomingAssessments, isFetchingAssessmentList };
};