import { Step } from 'react-joyride';

export const multipleClientsSteps: Step[] = [
  {
    target: '#walkthrough-dashboard-client-multi-step-1',
    content: 'Tap here to find a type of client',
    disableOverlayClose: true,
    disableCloseOnEsc: true,
    spotlightClicks: true,
    disableBeacon: true,
    placement: 'top-start',
  }, //0
  {
    target: '#walkthrough-dashboard-client-multi-step-2',
    content: "Tap 'Pregnanent mom' to see all your pregnant mom clients",
    disableOverlayClose: true,
    disableCloseOnEsc: true,
    spotlightClicks: true,
    // placement: 'bottom',
  }, //1
  {
    target: '#walkthrough-dashboard-client-step-2',
    content: 'Now you will see only pregnant moms in your list.',
    disableOverlayClose: true,
    disableCloseOnEsc: true,
    // placement: 'bottom',
  }, //2
  {
    target: '#walkthrough-dashboard-client-multi-step-4',
    content: "You can also search for a client's name here",
    disableOverlayClose: true,
    disableCloseOnEsc: true,
    disableBeacon: true,
    placement: 'right',
  }, //3
  {
    target: '#walkthrough-dashboard-client-multi-step-5',
    content: 'Tap this button to open a folder for a new pregnant mom or child',
    disableOverlayClose: true,
    disableCloseOnEsc: true,
    spotlightClicks: true,
    // placement: 'bottom',
  }, //4
  {
    target: '#walkthrough-last-step',
    content: 'Great job, you’re ready to start!',
    disableOverlayClose: true,
    disableBeacon: true,
    disableCloseOnEsc: true,
  }, // 5
];
