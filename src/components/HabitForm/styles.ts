import styled from 'styled-components'

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgb(17 17 17 / 45%);

  @media (max-width: 720px) {
    align-items: end;
    padding: 8px;
  }
`

export const Dialog = styled.div`
  width: min(100%, 480px);
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 16px 48px rgb(0 0 0 / 18%);

  @media (max-width: 720px) {
    width: 100%;
    max-height: calc(100vh - 16px);
    border-radius: 18px;
  }
`

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;

  @media (max-width: 720px) {
    gap: 12px;
    padding: 18px 16px;
  }

  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend,
  label {
    color: #242824;
    font-size: 13px;
    font-weight: 600;
  }
`

export const FormHeading = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  h2 {
    font-size: 20px;
  }

  button {
    border: 0;
    background: transparent;
    font-size: 26px;
    cursor: pointer;
  }
`

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;

  input:not([type='color']),
  textarea {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #d8ded8;
    border-radius: 10px;
    color: #171a17;
    font: inherit;
  }

  textarea {
    resize: vertical;
  }
`

export const ColorInput = styled.input`
  width: 52px;
  height: 36px;
  padding: 2px;
  border: 1px solid #d8ded8;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
`

export const WeekdayGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 10px;

  label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 400;
  }

  @media (max-width: 380px) {
    grid-template-columns: 1fr;
  }
`

export const ErrorMessage = styled.span`
  color: #b42318;
  font-size: 12px;
`

export const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;

  button {
    min-height: 40px;
    padding: 0 16px;
    border: 0;
    border-radius: 20px;
    background: #edf1ed;
    color: #171a17;
    font-weight: 600;
    cursor: pointer;
  }

  button[type='submit'] {
    background: #101111;
    color: #fff;
  }

  @media (max-width: 380px) {
    flex-direction: column-reverse;

    button {
      width: 100%;
    }
  }
`
